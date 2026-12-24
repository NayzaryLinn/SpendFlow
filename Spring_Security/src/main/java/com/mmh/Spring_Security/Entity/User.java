package com.mmh.Spring_Security.Entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String fullName;

    @Column(name = "role_change_notice")
    private String roleChangeNotice;

    private String department;
    private String jobTitle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;
    
    private LocalDateTime lastUsernameChangedAt;
    private LocalDateTime lastPasswordChangedAt;
    private String resetOtp;
    private LocalDateTime otpExpiry;

    @Builder.Default
    @Column(nullable = false)
    private int otpAttempts = 0;

    @Builder.Default
    @Column(nullable = false)
    private boolean otpVerified = false;
}