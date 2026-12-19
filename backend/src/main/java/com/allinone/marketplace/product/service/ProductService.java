package com.allinone.marketplace.product.service;

import com.allinone.marketplace.business.domain.Business;
import com.allinone.marketplace.business.service.BusinessService;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.inventory.domain.Inventory;
import com.allinone.marketplace.inventory.repository.InventoryRepository;
import com.allinone.marketplace.product.domain.Category;
import com.allinone.marketplace.product.domain.Product;
import com.allinone.marketplace.product.domain.ProductStatus;
import com.allinone.marketplace.product.domain.ProductVariant;
import com.allinone.marketplace.product.dto.ProductDtos.CreateProductRequest;
import com.allinone.marketplace.product.dto.ProductDtos.ProductResponse;
import com.allinone.marketplace.product.repository.CategoryRepository;
import com.allinone.marketplace.product.repository.ProductRepository;
import com.allinone.marketplace.product.repository.ProductVariantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;
    private final BusinessService businessService;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductVariantRepository variantRepository,
            InventoryRepository inventoryRepository,
            BusinessService businessService
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.variantRepository = variantRepository;
        this.inventoryRepository = inventoryRepository;
        this.businessService = businessService;
    }

    public Page<ProductResponse> listActiveProducts(Pageable pageable) {
        return productRepository.findByStatusAndIsVisibleTrue(ProductStatus.ACTIVE, pageable)
                .map(this::toResponse);
    }

    public ProductResponse getProduct(UUID productId) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return toResponse(p);
    }

    @Transactional
    public ProductResponse createProduct(String sellerEmail, CreateProductRequest req) {
        Business business = businessService.requireOwnedBusiness(req.businessId(), sellerEmail);
        String catSlug = slugify(req.categoryName());

        Category category = categoryRepository.findBySlugIgnoreCase(catSlug)
                .orElseGet(() -> {
                    Category c = new Category();
                    c.setName(req.categoryName().trim());
                    c.setSlug(catSlug);
                    return categoryRepository.save(c);
                });

        Product product = new Product();
        product.setBusiness(business);
        product.setCategory(category);
        product.setName(req.name().trim());
        product.setSlug(slugify(req.name()) + "-" + UUID.randomUUID().toString().substring(0, 6));
        product.setDescription(req.description());
        product.setBasePrice(req.basePrice());
        product.setDiscountPrice(req.discountPrice());
        product.setStatus(ProductStatus.ACTIVE);
        product.setVisible(true);
        product.setRequiresPrescription(req.requiresPrescription());

        Product saved = productRepository.save(product);

        ProductVariant defaultVariant = new ProductVariant();
        defaultVariant.setProduct(saved);
        defaultVariant.setName("Default");
        defaultVariant.setSku(req.sku() != null && !req.sku().isBlank()
                ? req.sku()
                : "SKU-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        ProductVariant savedVariant = variantRepository.save(defaultVariant);

        Inventory inventory = new Inventory();
        inventory.setProductVariant(savedVariant);
        inventory.setAvailableQty(req.initialStock());
        inventoryRepository.save(inventory);

        return toResponse(saved);
    }

    @Transactional
    public ProductResponse moderateProduct(UUID productId, ProductStatus status) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        product.setStatus(status);
        return toResponse(productRepository.save(product));
    }

    private String slugify(String raw) {
        return raw.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }

    private ProductResponse toResponse(Product p) {
        List<ProductVariant> variants = variantRepository.findByProductId(p.getId());
        int totalStock = variants.stream()
                .mapToInt(v -> inventoryRepository.findByProductVariantId(v.getId())
                        .map(Inventory::getAvailableQty)
                        .orElse(0))
                .sum();

        return new ProductResponse(
                p.getId(),
                p.getBusiness().getId(),
                p.getBusiness().getName(),
                p.getCategory().getName(),
                p.getName(),
                p.getSlug(),
                p.getDescription(),
                p.getBasePrice(),
                p.getDiscountPrice(),
                p.getStatus(),
                p.isVisible(),
                p.isRequiresPrescription(),
                totalStock
        );
    }
}
