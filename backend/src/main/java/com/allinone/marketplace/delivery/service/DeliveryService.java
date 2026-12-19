package com.allinone.marketplace.delivery.service;

import com.allinone.marketplace.common.exception.BusinessRuleException;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.delivery.domain.DeliveryAssignment;
import com.allinone.marketplace.delivery.repository.DeliveryAssignmentRepository;
import com.allinone.marketplace.order.domain.Order;
import com.allinone.marketplace.order.domain.OrderStatus;
import com.allinone.marketplace.order.repository.OrderRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class DeliveryService {

    private static final int MAX_OTP_ATTEMPTS = 5;

    private final DeliveryAssignmentRepository assignmentRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    public DeliveryService(
            DeliveryAssignmentRepository assignmentRepository,
            OrderRepository orderRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.assignmentRepository = assignmentRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<DeliveryAssignment> listForAgent(String agentEmail) {
        return assignmentRepository.findByDeliveryAgentUserEmailIgnoreCase(agentEmail);
    }

    @Transactional
    public DeliveryAssignment confirmDeliveryWithOtp(UUID assignmentId, String agentEmail, String rawOtp) {
        DeliveryAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery assignment not found"));

        if (assignment.getDeliveryAgent() == null ||
                !assignment.getDeliveryAgent().getUser().getEmail().equalsIgnoreCase(agentEmail)) {
            throw new BusinessRuleException("Assignment does not belong to this delivery agent");
        }
        if (assignment.getOtpAttempts() >= MAX_OTP_ATTEMPTS) {
            throw new BusinessRuleException("Maximum OTP attempts exceeded; contact support override");
        }
        if (assignment.getOtpHash() == null || !passwordEncoder.matches(rawOtp, assignment.getOtpHash())) {
            assignment.setOtpAttempts(assignment.getOtpAttempts() + 1);
            assignmentRepository.save(assignment);
            throw new BusinessRuleException("Invalid 6-digit delivery OTP");
        }

        assignment.setStatus("DELIVERED");
        assignment.setDeliveredAt(Instant.now());
        assignmentRepository.save(assignment);

        Order order = assignment.getOrder();
        order.setStatus(OrderStatus.DELIVERED);
        orderRepository.save(order);

        return assignment;
    }
}
