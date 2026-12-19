package com.allinone.marketplace.order.service;

import com.allinone.marketplace.business.domain.Business;
import com.allinone.marketplace.business.service.BusinessService;
import com.allinone.marketplace.common.exception.BusinessRuleException;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.inventory.domain.Inventory;
import com.allinone.marketplace.inventory.repository.InventoryRepository;
import com.allinone.marketplace.order.domain.Checkout;
import com.allinone.marketplace.order.domain.DeliveryAddress;
import com.allinone.marketplace.order.domain.Order;
import com.allinone.marketplace.order.domain.OrderItem;
import com.allinone.marketplace.order.domain.OrderStatus;
import com.allinone.marketplace.order.dto.OrderDtos.CheckoutItemInput;
import com.allinone.marketplace.order.dto.OrderDtos.CheckoutRequest;
import com.allinone.marketplace.order.dto.OrderDtos.CheckoutResponse;
import com.allinone.marketplace.order.dto.OrderDtos.OrderResponse;
import com.allinone.marketplace.order.repository.CheckoutRepository;
import com.allinone.marketplace.order.repository.DeliveryAddressRepository;
import com.allinone.marketplace.order.repository.OrderItemRepository;
import com.allinone.marketplace.order.repository.OrderRepository;
import com.allinone.marketplace.payment.domain.Payment;
import com.allinone.marketplace.payment.domain.PaymentMethod;
import com.allinone.marketplace.payment.domain.PaymentStatus;
import com.allinone.marketplace.payment.provider.PaymentProviderAdapter;
import com.allinone.marketplace.payment.repository.PaymentRepository;
import com.allinone.marketplace.product.domain.Product;
import com.allinone.marketplace.product.domain.ProductVariant;
import com.allinone.marketplace.product.repository.ProductRepository;
import com.allinone.marketplace.product.repository.ProductVariantRepository;
import com.allinone.marketplace.user.domain.User;
import com.allinone.marketplace.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class OrderService {

    private static final BigDecimal PLATFORM_FEE_RATE = new BigDecimal("0.05");
    private static final BigDecimal MIN_PLATFORM_FEE = new BigDecimal("10.00");

    private final CheckoutRepository checkoutRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final DeliveryAddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final BusinessService businessService;
    private final Map<PaymentMethod, PaymentProviderAdapter> paymentAdapters;

    public OrderService(
            CheckoutRepository checkoutRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            DeliveryAddressRepository addressRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            InventoryRepository inventoryRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository,
            BusinessService businessService,
            List<PaymentProviderAdapter> adapters
    ) {
        this.checkoutRepository = checkoutRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.addressRepository = addressRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.inventoryRepository = inventoryRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.businessService = businessService;
        this.paymentAdapters = new LinkedHashMap<>();
        for (PaymentProviderAdapter adapter : adapters) {
            this.paymentAdapters.put(adapter.supports(), adapter);
        }
    }

    @Transactional
    public CheckoutResponse createMultiVendorCheckout(String customerEmail, CheckoutRequest req) {
        User customer = userRepository.findByEmailIgnoreCase(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        var existing = checkoutRepository.findByIdempotencyKey(req.idempotencyKey());
        if (existing.isPresent()) {
            Checkout checkout = existing.get();
            if (!checkout.getCustomer().getId().equals(customer.getId())) {
                throw new BusinessRuleException("Idempotency key already used");
            }
            return toCheckoutResponse(checkout);
        }

        DeliveryAddress address = addressRepository.findById(req.deliveryAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Delivery address not found"));
        if (!address.getUser().getId().equals(customer.getId())) {
            throw new BusinessRuleException("Delivery address does not belong to customer");
        }

        Map<UUID, List<ResolvedLine>> byBusiness = new LinkedHashMap<>();
        BigDecimal itemsSubtotal = BigDecimal.ZERO;

        for (CheckoutItemInput item : req.items()) {
            Product product = productRepository.findById(item.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + item.productId()));

            ProductVariant variant = item.variantId() != null
                    ? variantRepository.findById(item.variantId())
                        .orElseThrow(() -> new ResourceNotFoundException("Variant not found"))
                    : variantRepository.findByProductId(product.getId()).stream().findFirst()
                        .orElseThrow(() -> new BusinessRuleException("Product has no active variant"));

            Inventory inventory = inventoryRepository.findByVariantIdForUpdate(variant.getId())
                    .orElseThrow(() -> new BusinessRuleException("Inventory record missing for variant"));
            if (inventory.getAvailableQty() < item.quantity()) {
                throw new BusinessRuleException("Insufficient stock for " + product.getName());
            }
            inventory.setAvailableQty(inventory.getAvailableQty() - item.quantity());
            inventoryRepository.save(inventory);

            BigDecimal unitPrice = variant.getPriceOverride() != null
                    ? variant.getPriceOverride()
                    : (product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getBasePrice());
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.quantity()));
            itemsSubtotal = itemsSubtotal.add(lineTotal);

            byBusiness.computeIfAbsent(product.getBusiness().getId(), k -> new ArrayList<>())
                    .add(new ResolvedLine(product, variant, unitPrice, item.quantity(), lineTotal));
        }

        BigDecimal deliveryFeesTotal = BigDecimal.ZERO;
        for (List<ResolvedLine> lines : byBusiness.values()) {
            Business biz = lines.get(0).product().getBusiness();
            deliveryFeesTotal = deliveryFeesTotal.add(biz.getDeliveryFee());
        }

        BigDecimal platformFee = itemsSubtotal.multiply(PLATFORM_FEE_RATE).setScale(2, RoundingMode.HALF_UP);
        if (platformFee.compareTo(MIN_PLATFORM_FEE) < 0) {
            platformFee = MIN_PLATFORM_FEE;
        }
        BigDecimal grandTotal = itemsSubtotal.add(deliveryFeesTotal).add(platformFee);

        String checkoutRef = "CHK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Checkout checkout = new Checkout();
        checkout.setCheckoutReference(checkoutRef);
        checkout.setIdempotencyKey(req.idempotencyKey());
        checkout.setCustomer(customer);
        checkout.setDeliveryAddress(address);
        checkout.setItemsSubtotal(itemsSubtotal);
        checkout.setDeliveryFeesTotal(deliveryFeesTotal);
        checkout.setPlatformFee(platformFee);
        checkout.setGrandTotal(grandTotal);
        checkout.setPaymentMethod(req.paymentMethod());
        checkout.setPaymentStatus(PaymentStatus.PENDING);
        Checkout savedCheckout = checkoutRepository.save(checkout);

        for (List<ResolvedLine> lines : byBusiness.values()) {
            Business biz = lines.get(0).product().getBusiness();
            BigDecimal sellerSubtotal = lines.stream().map(ResolvedLine::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal sellerDelivery = biz.getDeliveryFee();

            Order order = new Order();
            order.setOrderNumber("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            order.setCheckout(savedCheckout);
            order.setCustomer(customer);
            order.setBusiness(biz);
            order.setStatus(OrderStatus.PENDING);
            order.setSubtotal(sellerSubtotal);
            order.setDeliveryFee(sellerDelivery);
            order.setTotalAmount(sellerSubtotal.add(sellerDelivery));
            Order savedOrder = orderRepository.save(order);

            for (ResolvedLine line : lines) {
                OrderItem oi = new OrderItem();
                oi.setOrder(savedOrder);
                oi.setProduct(line.product());
                oi.setProductVariant(line.variant());
                oi.setProductNameSnapshot(line.product().getName());
                oi.setUnitPrice(line.unitPrice());
                oi.setQuantity(line.quantity());
                oi.setLineTotal(line.lineTotal());
                orderItemRepository.save(oi);
            }
        }

        PaymentProviderAdapter adapter = paymentAdapters.get(req.paymentMethod());
        String providerRef = adapter != null
                ? adapter.initiatePayment(checkoutRef, grandTotal, "ETB")
                : "PAY-" + checkoutRef;

        Payment payment = new Payment();
        payment.setCheckout(savedCheckout);
        payment.setProvider(req.paymentMethod());
        payment.setProviderTxRef(providerRef);
        payment.setIdempotencyKey("pay-" + req.idempotencyKey());
        payment.setAmount(grandTotal);
        payment.setCurrency("ETB");
        payment.setStatus(req.paymentMethod() == PaymentMethod.CASH_ON_DELIVERY ? PaymentStatus.PENDING : PaymentStatus.INITIATED);
        paymentRepository.save(payment);

        return toCheckoutResponse(savedCheckout);
    }

    public List<OrderResponse> listCustomerOrders(String customerEmail) {
        return orderRepository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(customerEmail)
                .stream().map(this::toOrderResponse).toList();
    }

    public List<OrderResponse> listSellerOrders(UUID businessId, String sellerEmail) {
        businessService.requireOwnedBusiness(businessId, sellerEmail);
        return orderRepository.findByBusinessIdOrderByCreatedAtDesc(businessId)
                .stream().map(this::toOrderResponse).toList();
    }

    @Transactional
    public OrderResponse updateSellerOrderStatus(UUID orderId, String sellerEmail, OrderStatus nextStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        businessService.requireOwnedBusiness(order.getBusiness().getId(), sellerEmail);
        order.setStatus(nextStatus);
        return toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancelCustomerOrder(UUID orderId, String customerEmail, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getCustomer().getEmail().equalsIgnoreCase(customerEmail)) {
            throw new BusinessRuleException("Access denied");
        }
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BusinessRuleException("Orders can only be cancelled while PENDING");
        }
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason);
        order.setCancelledBy(order.getCustomer().getId());
        return toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public void verifyPaymentCallback(PaymentMethod provider, String checkoutReference, String providerTxRef, String signature, String rawPayload) {
        PaymentProviderAdapter adapter = paymentAdapters.get(provider);
        if (adapter == null || !adapter.verifyServerCallback(providerTxRef, signature, rawPayload)) {
            throw new BusinessRuleException("Invalid payment provider callback signature");
        }
        Checkout checkout = checkoutRepository.findByCheckoutReference(checkoutReference)
                .orElseThrow(() -> new ResourceNotFoundException("Checkout not found"));
        Payment payment = paymentRepository.findByCheckoutId(checkout.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (payment.getStatus() == PaymentStatus.SUCCEEDED) {
            return; // Idempotent callback handling
        }

        payment.setProviderTxRef(providerTxRef);
        payment.setStatus(PaymentStatus.SUCCEEDED);
        payment.setVerifiedViaCallback(true);
        payment.setVerifiedAt(Instant.now());
        paymentRepository.save(payment);

        checkout.setPaymentStatus(PaymentStatus.SUCCEEDED);
        checkoutRepository.save(checkout);
    }

    private CheckoutResponse toCheckoutResponse(Checkout c) {
        List<OrderResponse> orders = orderRepository.findByCheckoutId(c.getId())
                .stream().map(this::toOrderResponse).toList();
        String providerRef = paymentRepository.findByCheckoutId(c.getId())
                .map(Payment::getProviderTxRef)
                .orElse(null);
        return new CheckoutResponse(
                c.getId(),
                c.getCheckoutReference(),
                c.getItemsSubtotal(),
                c.getDeliveryFeesTotal(),
                c.getPlatformFee(),
                c.getGrandTotal(),
                c.getPaymentMethod(),
                c.getPaymentStatus(),
                providerRef,
                orders
        );
    }

    private OrderResponse toOrderResponse(Order o) {
        return new OrderResponse(
                o.getId(),
                o.getOrderNumber(),
                o.getCheckout().getCheckoutReference(),
                o.getBusiness().getId(),
                o.getBusiness().getName(),
                o.getStatus(),
                o.getSubtotal(),
                o.getDeliveryFee(),
                o.getTotalAmount()
        );
    }

    private record ResolvedLine(
            Product product,
            ProductVariant variant,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal
    ) {}
}
