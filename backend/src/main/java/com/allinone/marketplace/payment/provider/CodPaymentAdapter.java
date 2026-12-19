package com.allinone.marketplace.payment.provider;

import com.allinone.marketplace.payment.domain.PaymentMethod;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CodPaymentAdapter implements PaymentProviderAdapter {

    @Override
    public PaymentMethod supports() {
        return PaymentMethod.CASH_ON_DELIVERY;
    }

    @Override
    public String initiatePayment(String checkoutReference, BigDecimal amount, String currency) {
        return "COD-" + checkoutReference;
    }

    @Override
    public boolean verifyServerCallback(String providerTxRef, String signatureHeader, String rawPayload) {
        return false;
    }
}
