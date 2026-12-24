package com.mmh.Spring_Security.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendWelcomeEmail(String toEmail, String fullName, String username, String role) {
        String subject = "Welcome to SpendFlow!";
        String text =
                "Hello " + fullName + ",\n\n" +
                "Your SpendFlow workspace account has been created successfully.\n\n" +
                "Account Summary:\n" +
                "• Username: " + username + "\n" +
                "• Email: " + toEmail + "\n" +
                "• Role: " + role + "\n\n" +
                "You can now sign in using your username or email address.\n\n" +
                "Best regards,\nSpendFlow Security Team";
        sendNotificationQuietly(toEmail, subject, text);
    }

    @Async
    public void sendOtpEmail(String toEmail, String fullName, String otp) {
        String subject = "SpendFlow - Your 6-Digit Verification OTP";
        String text =
                "Hello " + fullName + ",\n\n" +
                "Your 6-Digit Verification OTP Code is: " + otp + "\n\n" +
                "This code will expire in 10 minutes. If you did not request a password reset, please ignore this email.\n\n" +
                "Best regards,\nSpendFlow Security Team";
        sendNotificationQuietly(toEmail, subject, text);
    }

    @Async
    public void sendNewClaimToManager(
            String toEmail, String managerName, String employeeName,
            String department, String title, String category,
            String amount, boolean hasReceipt
    ) {
        String subject = "New Expense Claim Pending Approval: " + title;
        String text =
                "Hello " + managerName + ",\n\n" +
                employeeName + " (" + department + ") has submitted a new expense claim for your review.\n\n" +
                "Claim Details:\n" +
                "• Title: " + title + "\n" +
                "• Category: " + category + "\n" +
                "• Amount: " + amount + " MMK\n" +
                "• Receipt Attached: " + (hasReceipt ? "Yes" : "No") + "\n\n" +
                "Please sign in to SpendFlow to approve or reject this request.\n\n" +
                "Best regards,\nSpendFlow Workflow";
        sendNotificationQuietly(toEmail, subject, text);
    }

    @Async
    public void sendClaimReviewedNotifications(
            String employeeEmail, String employeeName, String managerName,
            String title, String category, String amount,
            boolean approved, String remark, List<String> financeAdminEmails
    ) {
        String statusText = approved ? "APPROVED" : "REJECTED";
        String cleanRemark = (remark == null || remark.isBlank()) ? "No remark provided" : remark;

        String empSubject = "Expense Claim " + statusText + ": " + title;
        String empText =
                "Hello " + employeeName + ",\n\n" +
                "Your expense claim has been " + statusText + " by " + managerName + ".\n\n" +
                "Summary:\n" +
                "• Title: " + title + "\n" +
                "• Category: " + category + "\n" +
                "• Amount: " + amount + " MMK\n" +
                "• Status: " + statusText + "\n" +
                "• Manager Remark: " + cleanRemark + "\n\n" +
                (approved
                        ? "Your claim has now been forwarded to Finance Admin for disbursement.\n\n"
                        : "Please contact your manager if you have any questions.\n\n") +
                "Best regards,\nSpendFlow Workflow";
        sendNotificationQuietly(employeeEmail, empSubject, empText);

        if (approved && financeAdminEmails != null) {
            String adminSubject = "Approved Claim Ready for Payout: " + title;
            String adminText =
                    "Hello Finance Team,\n\n" +
                    "An expense claim has been approved by " + managerName + " and is ready for disbursement.\n\n" +
                    "Payout Details:\n" +
                    "• Employee: " + employeeName + "\n" +
                    "• Title: " + title + "\n" +
                    "• Category: " + category + "\n" +
                    "• Amount: " + amount + " MMK\n\n" +
                    "Please sign in to SpendFlow to disburse and mark this claim as PAID.\n\n" +
                    "Best regards,\nSpendFlow Workflow";
            for (String adminEmail : financeAdminEmails) {
                sendNotificationQuietly(adminEmail, adminSubject, adminText);
            }
        }
    }

    @Async
    public void sendClaimPaidNotifications(
            String employeeEmail, String employeeName, String managerEmail,
            String managerName, String financeAdminName, String title, String amount
    ) {
        String empSubject = "Expense Reimbursed (PAID): " + title;
        String empText =
                "Hello " + employeeName + ",\n\n" +
                "Good news! Your approved expense claim has been disbursed and marked as PAID by " + financeAdminName + ".\n\n" +
                "Payment Summary:\n" +
                "• Title: " + title + "\n" +
                "• Paid Amount: " + amount + " MMK\n" +
                "• Status: PAID\n\n" +
                "Best regards,\nSpendFlow Finance Team";
        sendNotificationQuietly(employeeEmail, empSubject, empText);

        if (managerEmail != null && !managerEmail.isBlank()) {
            String mgrSubject = "Claim Payout Completed: " + title;
            String mgrText =
                    "Hello " + managerName + ",\n\n" +
                    "The expense claim you approved for " + employeeName + " has been disbursed by Finance (" + financeAdminName + ").\n\n" +
                    "• Title: " + title + "\n" +
                    "• Paid Amount: " + amount + " MMK\n\n" +
                    "Best regards,\nSpendFlow Finance Team";
            sendNotificationQuietly(managerEmail, mgrSubject, mgrText);
        }
    }

    private void sendNotificationQuietly(String toEmail, String subject, String text) {
        if (toEmail == null || toEmail.isBlank()) return;
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Could not send workflow email to {}: {}", toEmail, e.getMessage());
        }
    }
}