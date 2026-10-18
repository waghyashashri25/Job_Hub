package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentOrderResponseDto {
    private String orderId;
    private int amount;
    private String currency;
    private String keyId;
    private String planName;
    private String userName;
    private String userEmail;
    private String userPhone;
    private String description;
}
