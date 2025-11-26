from django.urls import path
from .views import ChangePasswordView, ForgotPasswordView, ResendOTPView, ResetPasswordView, SellerVerificationCheckView, UserRegisterView, UserLoginView, UserVerificationCreateView, VerifyOTPView

urlpatterns = [
    path("register/", UserRegisterView.as_view(), name="user-register"),
    path("login/", UserLoginView.as_view(), name="user-login"),
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("reset-password/", ResetPasswordView.as_view(), name="reset-password"),
    path('verify-otp/', VerifyOTPView.as_view(), name="verify_otp"),
    path('resend-otp/', ResendOTPView.as_view(), name="resend_otp"),
     # Submit verification
    path('submit/', UserVerificationCreateView.as_view(), name='verification-submit'),
    
      path("check-verification/", SellerVerificationCheckView.as_view(), name="check-verification"),




]
