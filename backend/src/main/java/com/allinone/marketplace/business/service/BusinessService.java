package com.allinone.marketplace.business.service;

import com.allinone.marketplace.business.domain.Business;
import com.allinone.marketplace.business.domain.BusinessCategory;
import com.allinone.marketplace.business.domain.SellerProfile;
import com.allinone.marketplace.business.domain.VerificationStatus;
import com.allinone.marketplace.business.dto.BusinessDtos.BusinessResponse;
import com.allinone.marketplace.business.dto.BusinessDtos.CreateBusinessRequest;
import com.allinone.marketplace.business.repository.BusinessCategoryRepository;
import com.allinone.marketplace.business.repository.BusinessRepository;
import com.allinone.marketplace.business.repository.SellerProfileRepository;
import com.allinone.marketplace.common.exception.BusinessRuleException;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.user.domain.User;
import com.allinone.marketplace.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final BusinessCategoryRepository categoryRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final UserRepository userRepository;

    public BusinessService(
            BusinessRepository businessRepository,
            BusinessCategoryRepository categoryRepository,
            SellerProfileRepository sellerProfileRepository,
            UserRepository userRepository
    ) {
        this.businessRepository = businessRepository;
        this.categoryRepository = categoryRepository;
        this.sellerProfileRepository = sellerProfileRepository;
        this.userRepository = userRepository;
    }

    public List<BusinessResponse> listVerifiedBusinesses() {
        return businessRepository.findByVerificationStatus(VerificationStatus.VERIFIED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public BusinessResponse getBusiness(UUID businessId) {
        Business b = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found"));
        return toResponse(b);
    }

    public List<BusinessResponse> listSellerBusinesses(String sellerEmail) {
        return businessRepository.findBySellerProfileUserEmailIgnoreCase(sellerEmail)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public BusinessResponse registerBusiness(String sellerEmail, CreateBusinessRequest req) {
        User seller = userRepository.findByEmailIgnoreCase(sellerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Seller user not found"));

        SellerProfile profile = sellerProfileRepository.findByUserEmailIgnoreCase(sellerEmail)
                .orElseGet(() -> {
                    SellerProfile sp = new SellerProfile();
                    sp.setUser(seller);
                    sp.setTinNumber(req.tinNumber());
                    sp.setBankName(req.bankName());
                    sp.setBankAccountNumber(req.bankAccountNumber());
                    sp.setBankAccountHolder(seller.getFullName());
                    return sellerProfileRepository.save(sp);
                });

        BusinessCategory category = categoryRepository.findByCodeIgnoreCase(req.categoryCode())
                .orElseThrow(() -> new ResourceNotFoundException("Business category not found: " + req.categoryCode()));

        String slug = toUniqueSlug(req.name());

        Business business = new Business();
        business.setSellerProfile(profile);
        business.setBusinessCategory(category);
        business.setName(req.name().trim());
        business.setSlug(slug);
        business.setDescription(req.description());
        business.setAddress(req.address());
        business.setCity(req.city() != null && !req.city().isBlank() ? req.city() : "Addis Ababa");
        business.setPhone(req.phone());
        business.setEmail(req.email());
        business.setDeliveryAvailable(req.deliveryAvailable());
        business.setDeliveryFee(req.deliveryFee());
        business.setMinOrderAmount(req.minOrderAmount());
        business.setVerificationStatus(VerificationStatus.PENDING);

        return toResponse(businessRepository.save(business));
    }

    @Transactional
    public BusinessResponse verifyBusiness(UUID businessId, VerificationStatus status) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found"));
        business.setVerificationStatus(status);
        return toResponse(businessRepository.save(business));
    }

    public Business requireOwnedBusiness(UUID businessId, String sellerEmail) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business not found"));
        if (!business.getSellerProfile().getUser().getEmail().equalsIgnoreCase(sellerEmail)) {
            throw new BusinessRuleException("Access denied: you do not own this business");
        }
        return business;
    }

    private String toUniqueSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        String candidate = base.isEmpty() ? "shop" : base;
        if (!businessRepository.existsBySlug(candidate)) {
            return candidate;
        }
        return candidate + "-" + UUID.randomUUID().toString().substring(0, 6);
    }

    private BusinessResponse toResponse(Business b) {
        return new BusinessResponse(
                b.getId(),
                b.getName(),
                b.getSlug(),
                b.getBusinessCategory().getCode(),
                b.getBusinessCategory().getName(),
                b.getDescription(),
                b.getAddress(),
                b.getCity(),
                b.getPhone(),
                b.getEmail(),
                b.isDeliveryAvailable(),
                b.getDeliveryFee(),
                b.getMinOrderAmount(),
                b.getVerificationStatus(),
                b.isOpen()
        );
    }
}
