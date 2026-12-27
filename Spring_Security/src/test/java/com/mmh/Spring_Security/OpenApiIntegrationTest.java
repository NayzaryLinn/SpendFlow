package com.mmh.Spring_Security;

import com.mmh.Spring_Security.Config.OpenApiConfig;
import com.mmh.Spring_Security.Config.SecurityConfig;
import com.mmh.Spring_Security.Controller.AdminController;
import com.mmh.Spring_Security.Controller.AuthController;
import com.mmh.Spring_Security.Controller.ClaimController;
import com.mmh.Spring_Security.Controller.ReportController;
import com.mmh.Spring_Security.Controller.UserController;
import com.mmh.Spring_Security.Security.CustomUserDetailsService;
import com.mmh.Spring_Security.Security.JwtAuthenticationFilter;
import com.mmh.Spring_Security.Security.JwtService;
import com.mmh.Spring_Security.Security.RateLimitFilter;
import com.mmh.Spring_Security.Security.TokenBlacklistService;
import com.mmh.Spring_Security.Service.AuditLogService;
import com.mmh.Spring_Security.Service.AuthService;
import com.mmh.Spring_Security.Service.ClaimService;
import com.mmh.Spring_Security.Service.ReportService;
import com.mmh.Spring_Security.Service.UserService;
import org.junit.jupiter.api.Test;
import org.springdoc.core.configuration.SpringDocConfiguration;
import org.springdoc.core.configuration.SpringDocSecurityConfiguration;
import org.springdoc.core.configuration.SpringDocSpecPropertiesConfiguration;
import org.springdoc.core.properties.SpringDocConfigProperties;
import org.springdoc.core.properties.SwaggerUiConfigProperties;
import org.springdoc.core.properties.SwaggerUiOAuthProperties;
import org.springdoc.webmvc.core.configuration.SpringDocWebMvcConfiguration;
import org.springdoc.webmvc.ui.SwaggerConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        AuthController.class,
        ClaimController.class,
        UserController.class,
        ReportController.class,
        AdminController.class
})
@Import({
        SecurityConfig.class,
        OpenApiConfig.class,
        JwtAuthenticationFilter.class,
        RateLimitFilter.class
})
@ImportAutoConfiguration({
        SpringDocConfiguration.class,
        SpringDocConfigProperties.class,
        SpringDocSecurityConfiguration.class,
        SpringDocSpecPropertiesConfiguration.class,
        SpringDocWebMvcConfiguration.class,
        SwaggerConfig.class,
        SwaggerUiConfigProperties.class,
        SwaggerUiOAuthProperties.class
})
class OpenApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private ClaimService claimService;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private ReportService reportService;

    @MockitoBean
    private AuditLogService auditLogService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @MockitoBean
    private TokenBlacklistService tokenBlacklistService;

    @Test
    void openApiDocsAreAccessibleAndContainConfiguredSpec() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").exists())
                .andExpect(jsonPath("$.info.title").value("SpendFlow Expense Management API"))
                .andExpect(jsonPath("$.info.version").value("v1.0"))
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.type").value("http"))
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
                .andExpect(jsonPath("$.paths['/api/auth/login'].post").exists())
                .andExpect(jsonPath("$.paths['/api/auth/login'].post.security").isEmpty())
                .andExpect(jsonPath("$.paths['/api/auth/logout'].post").exists())
                .andExpect(jsonPath("$.paths['/api/claims'].post.requestBody.content['multipart/form-data']").exists())
                .andExpect(jsonPath("$.paths['/api/users/me'].get").exists())
                .andExpect(jsonPath("$.paths['/api/reports/claim-voucher/{id}'].get").exists())
                .andExpect(jsonPath("$.paths['/api/admin/audit-logs'].get").exists())
                .andExpect(jsonPath("$.components.schemas.ClaimResponse").exists())
                .andExpect(jsonPath("$.components.schemas.ErrorResponse").exists());
    }

    @Test
    void swaggerUiEndpointsArePermittedWithoutAuth() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/swagger-ui.html"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void existingApiSecurityRulesRemainIntact() throws Exception {
        when(authService.getRoleAvailability()).thenReturn(Map.of("adminExists", false));

        mockMvc.perform(get("/api/auth/availability"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized());
    }
}
