package com.allinone.marketplace.admin.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "platform_settings")
public class PlatformSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "platform_name", nullable = false, length = 120)
    private String platformName = "ALL-IN-ONE MARKETPLACE";

    @Column(nullable = false, length = 10)
    private String currency = "ETB";

    @Column(name = "default_commission_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal defaultCommissionRate = new BigDecimal("10.00");

    @Column(name = "platform_fee_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal platformFeeRate = new BigDecimal("5.00");

    @Column(name = "min_platform_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal minPlatformFee = new BigDecimal("10.00");

    @Column(name = "vat_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal vatRate = new BigDecimal("15.00");

    @Column(name = "max_cod_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal maxCodAmount = new BigDecimal("15000.00");

    @Column(name = "enable_telebirr", nullable = false)
    private boolean enableTelebirr = true;

    @Column(name = "enable_cbe_birr", nullable = false)
    private boolean enableCbeBirr = true;

    @Column(name = "enable_cod", nullable = false)
    private boolean enableCod = true;

    @Column(name = "enable_card", nullable = false)
    private boolean enableCard = true;

    @Column(name = "require_otp_for_delivery", nullable = false)
    private boolean requireOtpForDelivery = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public UUID getId() { return id; }
    public String getPlatformName() { return platformName; }
    public void setPlatformName(String platformName) { this.platformName = platformName; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public BigDecimal getDefaultCommissionRate() { return defaultCommissionRate; }
    public void setDefaultCommissionRate(BigDecimal defaultCommissionRate) { this.defaultCommissionRate = defaultCommissionRate; }
    public BigDecimal getPlatformFeeRate() { return platformFeeRate; }
    public void setPlatformFeeRate(BigDecimal platformFeeRate) { this.platformFeeRate = platformFeeRate; }
    public BigDecimal getMinPlatformFee() { return minPlatformFee; }
    public void setMinPlatformFee(BigDecimal minPlatformFee) { this.minPlatformFee = minPlatformFee; }
    public BigDecimal getVatRate() { return vatRate; }
    public void setVatRate(BigDecimal vatRate) { this.vatRate = vatRate; }
    public BigDecimal getMaxCodAmount() { return maxCodAmount; }
    public void setMaxCodAmount(BigDecimal maxCodAmount) { this.maxCodAmount = maxCodAmount; }
    public boolean isEnableTelebirr() { return enableTelebirr; }
    public void setEnableTelebirr(boolean enableTelebirr) { this.enableTelebirr = enableTelebirr; }
    public boolean isEnableCbeBirr() { return enableCbeBirr; }
    public void setEnableCbeBirr(boolean enableCbeBirr) { this.enableCbeBirr = enableCbeBirr; }
    public boolean isEnableCod() { return enableCod; }
    public void setEnableCod(boolean enableCod) { this.enableCod = enableCod; }
    public boolean isEnableCard() { return enableCard; }
    public void setEnableCard(boolean enableCard) { this.enableCard = enableCard; }
    public boolean isRequireOtpForDelivery() { return requireOtpForDelivery; }
    public void setRequireOtpForDelivery(boolean requireOtpForDelivery) { this.requireOtpForDelivery = requireOtpForDelivery; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
