package com.allinone.marketplace.payment.provider;

import com.allinone.marketplace.payment.domain.PaymentMethod;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Component
public class CbeBirrPaymentAdapter implements PaymentProviderAdapter {

    @Override
    public PaymentMethod supports() {
        return PaymentMethod.CBE_BIRR;
    }

    @Override
    public String initiatePayment(String checkoutReference, BigDecimal amount, String currency) {
        return "CBE-INT-" + checkoutReference + "-" + UUID.randomUUID().toString().substring(0, 6);
    }

    @Override
    public boolean verifyServerCallback(String providerTxRef, String signatureHeader, String rawPayload) {
        // Server-side verification stub: requires signed CBE Birr gateway callback in production
        return providerTxRef != null && !providerTxRef.isBlank() && signatureHeader != null && !signatureHeader.isBlank();
    }
}
