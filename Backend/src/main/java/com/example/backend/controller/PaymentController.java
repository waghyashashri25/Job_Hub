package com.example.backend.controller;

import com.example.backend.dto.PaymentOrderResponseDto;
import com.example.backend.dto.PaymentVerificationRequestDto;
import com.example.backend.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /**
     * Create a Razorpay test order for the requested subscription plan
     */
    @PostMapping("/create-order")
    public ResponseEntity<PaymentOrderResponseDto> createOrder(
            @RequestParam(defaultValue = "MONTHLY") String plan,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        if (email == null || email.isBlank()) {
            return ResponseEntity.status(401).build();
        }
        PaymentOrderResponseDto order = paymentService.createOrder(email, plan);
        return ResponseEntity.ok(order);
    }

    /**
     * Verify payment signature and activate Pro membership
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            @RequestBody PaymentVerificationRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        if (email == null || email.isBlank()) {
            return ResponseEntity.status(401).build();
        }
        Map<String, Object> result = paymentService.verifyPayment(email, request);
        return ResponseEntity.ok(result);
    }

    /**
     * Get current user subscription status
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        if (email == null || email.isBlank()) {
            return ResponseEntity.status(401).build();
        }
        Map<String, Object> status = paymentService.getSubscriptionStatus(email);
        return ResponseEntity.ok(status);
    }
}
