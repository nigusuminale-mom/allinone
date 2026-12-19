package com.allinone.marketplace.payment.provider;

import com.allinone.marketplace.payment.domain.PaymentMethod;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.UUID;

@Component
public class TelebirrPaymentAdapter implements PaymentProviderAdapter {

    @Value("${TELEBIRR_WEBHOOK_SECRET:dev-telebirr-secret}")
    private String webhookSecret;

    @Override
    public PaymentMethod supports() {
        return PaymentMethod.TELEBIRR;
    }

    @Override
    public String initiatePayment(String checkoutReference, BigDecimal amount, String currency) {
        return "TB-INT-" + checkoutReference + "-" + UUID.randomUUID().toString().substring(0, 6);
    }

    @Override
    public boolean verifyServerCallback(String providerTxRef, String signatureHeader, String rawPayload) {
        if (providerTxRef == null || signatureHeader == null || rawPayload == null) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String expected = HexFormat.of().formatHex(mac.doFinal(rawPayload.getBytes(StandardCharsets.UTF_8)));
            return expected.equalsIgnoreCase(signatureHeader);
        } catch (Exception e) {
            return false;
        }
    }
}
