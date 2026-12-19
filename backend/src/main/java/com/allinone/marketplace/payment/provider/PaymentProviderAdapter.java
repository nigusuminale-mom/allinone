package com.allinone.marketplace.payment.provider;

import com.allinone.marketplace.payment.domain.PaymentMethod;

import java.math.BigDecimal;

public interface PaymentProviderAdapter {
    PaymentMethod supports();
    String initiatePayment(String checkoutReference, BigDecimal amount, String currency);
    boolean verifyServerCallback(String providerTxRef, String signatureHeader, String rawPayload);
}
