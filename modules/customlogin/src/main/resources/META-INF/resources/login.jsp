<%--
/**
 * SPDX-FileCopyrightText: (c) 2000 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */
--%>

<%@page import="com.liferay.portal.kernel.util.Validator"%>
<%@ include file="/init.jsp" %>
<portlet:actionURL name="/verify/otp" var="verifyOtpURL" />
<portlet:resourceURL id="/send/otp" var="sendOtpURL" />

<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');

  :root {
    --bg:      #0a0c10;
    --surf:    #10131a;
    --surf2:   #181c26;
    --border:  rgba(255,255,255,0.07);
    --accent:  #5b6cf9;
    --accent2: #06d6a0;
    --danger:  #f87171;
    --text:    #e8eaf0;
    --muted:   #7a7f96;
  }

  /* ── Full-page dark background ── */
  body,
  #wrapper,
  #content,
  #main-content,
  .portlet-body,
  .portlet-content,
  .portlet-boundary {
    background: var(--bg) !important;
    color: var(--text) !important;
  }

  /* ── Center the login card ── */
  .login-container {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    min-height: 100vh !important;
    padding: 40px 16px !important;
    background: var(--bg) !important;
    font-family: 'Inter', sans-serif !important;
  }

  /* ── Card ── */
  .sign-in-form {
    background: var(--surf) !important;
    border: 1px solid var(--border) !important;
    border-radius: 20px !important;
    padding: 40px 36px !important;
    width: 100% !important;
    max-width: 440px !important;
    box-shadow: 0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(91,108,249,0.08) !important;
    position: relative !important;
  }

  /* Glow accent top edge */
  .sign-in-form::before {
    content: '';
    position: absolute;
    top: 0; left: 50%; transform: translateX(-50%);
    width: 60%; height: 1px;
    background: linear-gradient(90deg, transparent, var(--accent), var(--accent2), transparent);
    border-radius: 0 0 2px 2px;
  }

  /* ── Logo / brand header ── */
  .sign-in-form::after {
    content: 'T#  TicketFlow';
    display: block;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: var(--text);
    letter-spacing: -0.3px;
    text-align: center;
    margin-bottom: 6px;
  }

  /* Sub-heading */
  .sign-in-form .sign-in-heading,
  .sign-in-form > fieldset:first-of-type::before {
    display: block;
    text-align: center;
    font-size: 13px;
    color: var(--muted);
    margin-bottom: 28px;
    font-family: 'Inter', sans-serif;
  }

  /* ── Radio group — login type switcher ── */
  .sign-in-form .field-wrapper label,
  .sign-in-form fieldset label,
  .sign-in-form .control-label,
  .sign-in-form label {
    color: var(--muted) !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    text-transform: uppercase !important;
    letter-spacing: .06em !important;
    font-family: 'Inter', sans-serif !important;
  }

  /* Radio button pill row */
  .sign-in-form fieldset > div[style*="flex"] {
    background: var(--surf2) !important;
    border: 1px solid var(--border) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    display: flex !important;
    gap: 4px !important;
    margin-bottom: 24px !important;
  }

  /* Each radio wrapper */
  .sign-in-form fieldset > div[style*="flex"] .field-wrapper,
  .sign-in-form fieldset > div[style*="flex"] > span,
  .sign-in-form fieldset > div[style*="flex"] > div {
    flex: 1 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Hide default radio circle */
  .sign-in-form input[type="radio"] {
    display: none !important;
  }

  /* Style radio label as pill button */
  .sign-in-form input[type="radio"] + label,
  .sign-in-form label[for$="employee"],
  .sign-in-form label[for$="customer"],
  .sign-in-form label[for$="admin"] {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 8px 12px !important;
    border-radius: 8px !important;
    cursor: pointer !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    text-transform: none !important;
    letter-spacing: 0 !important;
    color: var(--muted) !important;
    transition: all .2s ease !important;
    user-select: none !important;
    width: 100% !important;
    text-align: center !important;
  }

  .sign-in-form input[type="radio"]:checked + label {
    background: var(--accent) !important;
    color: #fff !important;
    box-shadow: 0 4px 12px rgba(91,108,249,.35) !important;
  }

  /* ── Text inputs ── */
  .sign-in-form input[type="text"],
  .sign-in-form input[type="password"],
  .sign-in-form input[type="email"] {
    width: 100% !important;
    background: var(--surf2) !important;
    border: 1px solid var(--border) !important;
    border-radius: 10px !important;
    padding: 12px 14px !important;
    font-size: 14px !important;
    color: var(--text) !important;
    font-family: 'Inter', sans-serif !important;
    outline: none !important;
    transition: border-color .2s, box-shadow .2s !important;
    box-shadow: none !important;
  }
  .sign-in-form input[type="text"]::placeholder,
  .sign-in-form input[type="password"]::placeholder,
  .sign-in-form input[type="email"]::placeholder {
    color: var(--muted) !important;
  }
  .sign-in-form input[type="text"]:focus,
  .sign-in-form input[type="password"]:focus,
  .sign-in-form input[type="email"]:focus {
    border-color: rgba(91,108,249,.6) !important;
    box-shadow: 0 0 0 3px rgba(91,108,249,.12) !important;
  }

  /* Form group spacing */
  .sign-in-form .form-group,
  .sign-in-form .field-wrapper {
    margin-bottom: 16px !important;
  }

  /* ── Caps Lock warning ── */
  #<portlet:namespace />passwordCapsLockSpan {
    font-size: 11px !important;
    color: var(--danger) !important;
    margin-top: 4px !important;
    display: block !important;
  }

  /* ── Customer OTP section ── */
  #<portlet:namespace />customerFields {
    background: var(--surf2) !important;
    border: 1px solid var(--border) !important;
    border-radius: 12px !important;
    padding: 20px !important;
    margin-bottom: 20px !important;
  }
  #<portlet:namespace />customerFields input {
    width: 100% !important;
    background: var(--bg) !important;
    border: 1px solid var(--border) !important;
    border-radius: 10px !important;
    padding: 11px 14px !important;
    font-size: 14px !important;
    color: var(--text) !important;
    font-family: 'Inter', sans-serif !important;
    outline: none !important;
    transition: border-color .2s, box-shadow .2s !important;
    margin-bottom: 12px !important;
  }
  #<portlet:namespace />customerFields input:focus {
    border-color: rgba(91,108,249,.6) !important;
    box-shadow: 0 0 0 3px rgba(91,108,249,.12) !important;
  }
  /* OTP button row */
  #<portlet:namespace />customerFields > div[style*="flex"] {
    display: flex !important;
    gap: 10px !important;
    margin-top: 4px !important;
  }

  /* ── All buttons ── */
  .sign-in-form .btn,
  .sign-in-form input[type="submit"],
  .sign-in-form button[type="submit"] {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 7px !important;
    padding: 12px 22px !important;
    border-radius: 10px !important;
    font-size: 14px !important;
    font-weight: 600 !important;
    font-family: 'Inter', sans-serif !important;
    cursor: pointer !important;
    border: none !important;
    transition: all .18s ease !important;
    width: 100% !important;
  }

  /* Primary sign-in button */
  .sign-in-form .btn-primary,
  .sign-in-form #<portlet:namespace />submitButton {
    background: linear-gradient(135deg, var(--accent), #4a5be8) !important;
    color: #fff !important;
    box-shadow: 0 4px 16px rgba(91,108,249,.3) !important;
    margin-top: 8px !important;
  }
  .sign-in-form .btn-primary:hover,
  .sign-in-form #<portlet:namespace />submitButton:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 8px 24px rgba(91,108,249,.45) !important;
  }

  /* Secondary / ghost buttons (Send OTP, Verify OTP) */
  .sign-in-form .btn-default:not(.btn-primary),
  #<portlet:namespace />customerFields .btn {
    background: rgba(255,255,255,.05) !important;
    color: var(--text) !important;
    border: 1px solid var(--border) !important;
    box-shadow: none !important;
  }
  .sign-in-form .btn-default:not(.btn-primary):hover,
  #<portlet:namespace />customerFields .btn:hover {
    background: rgba(255,255,255,.09) !important;
    border-color: rgba(91,108,249,.4) !important;
  }

  /* OTP Send button specific (first button = accent2) */
  #<portlet:namespace />customerFields .btn:first-child {
    background: rgba(6,214,160,.12) !important;
    color: var(--accent2) !important;
    border: 1px solid rgba(6,214,160,.25) !important;
  }
  #<portlet:namespace />customerFields .btn:first-child:hover {
    background: rgba(6,214,160,.2) !important;
  }

  /* Button row */
  .sign-in-form .btn-group,
  .sign-in-form .button-holder {
    margin-top: 8px !important;
  }

  /* ── Alert messages ── */
  .sign-in-form .alert,
  .sign-in-form .portlet-msg-error,
  .sign-in-form .portlet-msg-success,
  .sign-in-form .lfr-alert-container .alert {
    border-radius: 10px !important;
    padding: 12px 14px !important;
    font-size: 13px !important;
    margin-bottom: 16px !important;
    border: none !important;
  }
  .sign-in-form .alert-danger,
  .sign-in-form .portlet-msg-error {
    background: rgba(248,113,113,.1) !important;
    border: 1px solid rgba(248,113,113,.25) !important;
    color: var(--danger) !important;
  }
  .sign-in-form .alert-success,
  .sign-in-form .portlet-msg-success {
    background: rgba(6,214,160,.08) !important;
    border: 1px solid rgba(6,214,160,.25) !important;
    color: var(--accent2) !important;
  }
  .sign-in-form .inline-alert-container { margin-bottom: 0 !important; }

  /* ── Divider between sections ── */
  .sign-in-form fieldset + fieldset {
    border-top: 1px solid var(--border) !important;
    padding-top: 20px !important;
    margin-top: 4px !important;
  }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--surf); }
  ::-webkit-scrollbar-thumb { background: rgba(91,108,249,.4); border-radius: 999px; }

  /* ── Fade in ── */
  @keyframes lf-fade { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  .sign-in-form { animation: lf-fade .35s ease forwards !important; }

  /* ── Responsive ── */
  @media (max-width: 480px) {
    .sign-in-form { padding: 28px 20px !important; }
  }
</style>

<liferay-ui:error key="invalidOtp" message="Please enter a valid OTP." />
<liferay-ui:error key="invalidEmail" message="Please enter a valid Email." />

<c:choose>
	<c:when test="<%= themeDisplay.isSignedIn() %>">

		<%
		String signedInAs = HtmlUtil.escape(user.getFullName());

		if (themeDisplay.isShowMyAccountIcon() && (themeDisplay.getURLMyAccount() != null)) {
			String myAccountURL = String.valueOf(themeDisplay.getURLMyAccount());

			signedInAs = "<a class=\"signed-in\" href=\"" + HtmlUtil.escape(myAccountURL) + "\">" + signedInAs + "</a>";
		}
		%>

		<liferay-ui:message arguments="<%= signedInAs %>" key="you-are-signed-in-as-x" translateArguments="<%= false %>" />
	</c:when>
	<c:otherwise>

		<%
		String formName = "loginForm";

		String redirect = ParamUtil.getString(request, "redirect");

		String login = (String)SessionErrors.get(renderRequest, "login");

		if (Validator.isNull(login)) {
			login = LoginUtil.getLogin(request, "login", company);
		}

		String password = StringPool.BLANK;
		boolean rememberMe = ParamUtil.getBoolean(request, "rememberMe");

		if (Validator.isNull(authType)) {
			authType = company.getAuthType();
		}
		%>

		<div class="login-container">
			<portlet:actionURL name="/login/login" secure="<%= request.isSecure() %>" var="loginURL">
				<portlet:param name="mvcRenderCommandName" value="/login/login" />
			</portlet:actionURL>

			<aui:form action="<%= loginURL %>" autocomplete='<%= PropsValues.COMPANY_SECURITY_LOGIN_FORM_AUTOCOMPLETE ? "on" : "off" %>' cssClass="sign-in-form" method="post" name="<%= formName %>" onSubmit="event.preventDefault();" validateOnBlur="<%= false %>">
				<aui:input name="saveLastPath" type="hidden" value="<%= false %>" />
				<aui:input name="redirect" type="hidden" value="<%= redirect %>" />
				<aui:input name="doActionAfterLogin" type="hidden" value="<%= portletName.equals(PortletKeys.FAST_LOGIN) ? true : false %>" />

				<div class="inline-alert-container lfr-alert-container"></div>

				<%
				String selectedLoginType = (String)request.getAttribute("loginType");
				if (Validator.isNull(selectedLoginType)) {
				    selectedLoginType = "admin";
				}
				%>

				<%-- Login type switcher --%>
				<aui:fieldset>
				    <div style="display: flex; gap: 20px;">
				        <aui:input type="radio" name="loginType" id="employee" label="Employee" value="employee"
				            checked="<%= selectedLoginType.equals("employee") %>" />
				        <aui:input type="radio" name="loginType" id="customer" label="Customer" value="customer"
				            checked="<%= selectedLoginType.equals("customer") %>" />
				        <aui:input type="radio" name="loginType" id="admin" label="Admin" value="admin"
				            checked="<%= selectedLoginType.equals("admin") %>" />
				    </div>
				</aui:fieldset>

				<%-- Customer OTP fields --%>
				<div id="<portlet:namespace />customerFields" style="display: none;">
				    <aui:input name="emailAddress" id="emailAddress" label="Email Address" type="text" required="true" />
				    <aui:input name="otp" label="OTP" type="text" id="otpField" style="display: none;" />
				    <div style="display: flex; gap: 10px; margin-top: 10px;">
				        <aui:button type="submit" value="Send OTP" onClick="submitSendOtpForm()" />
				        <aui:button type="submit" value="Verify OTP" onClick="verifyOtpForm()" />
				    </div>
				</div>

				<liferay-util:dynamic-include key="com.liferay.login.web#/login.jsp#alertPre" />

				<c:choose>
					<c:when test='<%= SessionMessages.contains(request, "forgotPasswordSent") %>'>
						<div class="alert alert-success">
							<liferay-ui:message key="your-request-completed-successfully" />
						</div>
					</c:when>
					<c:when test='<%= SessionMessages.contains(request, "userAdded") %>'>
						<%
						String userEmailAddress = (String)SessionMessages.get(request, "userAdded");
						%>
						<div class="alert alert-success">
							<liferay-ui:message key="thank-you-for-creating-an-account" />
							<c:if test="<%= company.isStrangersVerify() %>">
								<liferay-ui:message arguments="<%= HtmlUtil.escape(userEmailAddress) %>" key="your-email-verification-code-was-sent-to-x" translateArguments="<%= false %>" />
							</c:if>
							<c:if test="<%= PrefsPropsUtil.getBoolean(company.getCompanyId(), PropsKeys.ADMIN_EMAIL_USER_ADDED_ENABLED) %>">
								<c:choose>
									<c:when test="<%= PrefsPropsUtil.getBoolean(company.getCompanyId(), PropsKeys.LOGIN_CREATE_ACCOUNT_ALLOW_CUSTOM_PASSWORD, PropsValues.LOGIN_CREATE_ACCOUNT_ALLOW_CUSTOM_PASSWORD) %>">
										<liferay-ui:message key="use-your-password-to-login" />
									</c:when>
									<c:otherwise>
										<liferay-ui:message arguments="<%= HtmlUtil.escape(userEmailAddress) %>" key="you-can-set-your-password-following-instructions-sent-to-x" translateArguments="<%= false %>" />
									</c:otherwise>
								</c:choose>
							</c:if>
						</div>
					</c:when>
					<c:when test='<%= SessionMessages.contains(request, "userPending") %>'>
						<%
						String userEmailAddress = (String)SessionMessages.get(request, "userPending");
						%>
						<div class="alert alert-success">
							<liferay-ui:message arguments="<%= HtmlUtil.escape(userEmailAddress) %>" key="thank-you-for-creating-an-account.-you-will-be-notified-via-email-at-x-when-your-account-has-been-approved" translateArguments="<%= false %>" />
						</div>
					</c:when>
				</c:choose>

				<c:if test="<%= PropsValues.SESSION_ENABLE_PERSISTENT_COOKIES && PropsValues.SESSION_TEST_COOKIE_SUPPORT %>">
					<div class="alert alert-danger" id="<portlet:namespace />cookieDisabled" style="display: none;">
						<liferay-ui:message key="authentication-failed-please-enable-browser-cookies" />
					</div>
				</c:if>

				<c:choose>
					<c:when test="<%= company.isSendPasswordResetLink() %>">
						<liferay-ui:error exception="<%= AuthException.class %>" message="authentication-failed-due-to-incorrect-credentials-or-account-lockout" />
					</c:when>
					<c:otherwise>
						<liferay-ui:error exception="<%= AuthException.class %>" message="authentication-failed" />
					</c:otherwise>
				</c:choose>

				<liferay-ui:error exception="<%= CompanyMaxUsersException.class %>" message="unable-to-log-in-because-the-maximum-number-of-users-has-been-reached" />
				<liferay-ui:error exception="<%= CookieNotSupportedException.class %>" message="authentication-failed-please-enable-browser-cookies" />
				<liferay-ui:error exception="<%= NoSuchUserException.class %>" message="authentication-failed" />
				<liferay-ui:error exception="<%= PasswordExpiredException.class %>" message="your-password-has-expired" />
				<liferay-ui:error exception="<%= UserEmailAddressException.MustNotBeNull.class %>" message="please-enter-an-email-address" />
				<liferay-ui:error exception="<%= UserLockoutException.LDAPLockout.class %>" message="this-account-is-locked" />

				<c:choose>
					<c:when test="<%= company.isSendPasswordResetLink() %>">
						<liferay-ui:error exception="<%= UserLockoutException.PasswordPolicyLockout.class %>" message="authentication-failed-due-to-incorrect-credentials-or-account-lockout" />
					</c:when>
					<c:otherwise>
						<liferay-ui:error exception="<%= UserLockoutException.PasswordPolicyLockout.class %>" message="authentication-failed" />
					</c:otherwise>
				</c:choose>

				<liferay-ui:error exception="<%= UserPasswordException.class %>" message="authentication-failed" />
				<liferay-ui:error exception="<%= UserScreenNameException.MustNotBeNull.class %>" message="the-screen-name-cannot-be-blank" />

				<liferay-util:dynamic-include key="com.liferay.login.web#/login.jsp#alertPost" />

				<aui:fieldset>
					<%
					String loginLabel = null;

					if (authType.equals(CompanyConstants.AUTH_TYPE_EA)) {
						loginLabel = "email-address";
					}
					else if (authType.equals(CompanyConstants.AUTH_TYPE_SN)) {
						loginLabel = "screen-name";
					}
					else if (authType.equals(CompanyConstants.AUTH_TYPE_ID)) {
						loginLabel = "id";
					}
					%>

					<aui:input cssClass="clearable" label="<%= loginLabel %>" name="login" required="<%= true %>" showRequiredLabel="<%= false %>" type="text" value="<%= login %>">
						<c:if test="<%= authType.equals(CompanyConstants.AUTH_TYPE_EA) %>">
							<aui:validator name="email" />
						</c:if>
					</aui:input>

					<aui:input name="password" required="<%= true %>" showRequiredLabel="<%= false %>" type="password" value="<%= password %>" />

				</aui:fieldset>

				<aui:button-row>
					<aui:button type="submit" value="sign-in" id="submitButton" onClick="submitLoginActionViaJQuery()"/>
				</aui:button-row>

			</aui:form>
		</div>

		<aui:script sandbox="<%= true %>">
	var form = document.getElementById('<portlet:namespace /><%= formName %>');

	if (form) {
		form.addEventListener('submit', (event) => {
			<c:if test="<%= PropsValues.SESSION_ENABLE_PERSISTENT_COOKIES && PropsValues.SESSION_TEST_COOKIE_SUPPORT %>">
				if (!navigator.cookieEnabled) {
					document.getElementById('<portlet:namespace />cookieDisabled').style.display = '';
					return;
				}
			</c:if>

			<c:if test="<%= Validator.isNotNull(redirect) %>">
				var redirect = form.querySelector('#<portlet:namespace />redirect');

				if (redirect) {
					var redirectVal = redirect.getAttribute('value');
					redirect.setAttribute('value', redirectVal + window.location.hash);
				}
			</c:if>

			submitForm(form);
		});

		var password = form.querySelector('#<portlet:namespace />password');

		if (password) {
			password.addEventListener('keypress', (event) => {
				Liferay.Util.showCapsLock(event, '<portlet:namespace />passwordCapsLockSpan');
			});
		}
	}

(function () {
	function initLoginSwitcher() {
		var ns = '<portlet:namespace />';

		var $customerRadio  = document.getElementById(ns + 'customer');
		var $employeeRadio  = document.getElementById(ns + 'employee');
		var $adminRadio     = document.getElementById(ns + 'admin');
		var $customerFields = document.getElementById(ns + 'customerFields');
		var $loginInput     = document.querySelector('input[name="' + ns + 'login"]');
		var $passwordInput  = document.querySelector('input[name="' + ns + 'password"]');
		var $submitBtn      = document.getElementById(ns + 'submitButton');

		if (!$customerRadio || !$employeeRadio || !$adminRadio ||
		    !$customerFields || !$loginInput || !$passwordInput || !$submitBtn) {
			console.warn('Login switcher: some required fields are missing in the DOM');
			return;
		}

		var $loginWrapper    = $loginInput.closest('.form-group');
		var $passwordWrapper = $passwordInput.closest('.form-group');

		/* Grab the aui:button-row wrapper — hides the whole row cleanly */
		var $btnRow = $submitBtn.closest('.button-holder')
		           || $submitBtn.closest('.aui-button-row')
		           || $submitBtn.closest('.btn-group')
		           || $submitBtn.parentElement;

		function toggleFields() {
            var isCustomer = document.querySelector('input[name="' + ns + 'loginType"]:checked').value === 'customer';

            if (isCustomer) {
                $customerFields.style.display = 'block';
                if ($loginWrapper)    $loginWrapper.style.display    = 'none';
                if ($passwordWrapper) $passwordWrapper.style.display = 'none';
                if ($btnRow)          $btnRow.style.display          = 'none';
            } else {
                $customerFields.style.display = 'none';
                if ($loginWrapper)    $loginWrapper.style.display    = '';
                if ($passwordWrapper) $passwordWrapper.style.display = '';
                if ($btnRow)          $btnRow.style.display          = '';
            }
        }

		$customerRadio.addEventListener('change', toggleFields);
		$employeeRadio.addEventListener('change', toggleFields);
		$adminRadio.addEventListener('change', toggleFields);

		/* Run once on load to apply the default state */
		toggleFields();
	}

	/* Wait for all portlets to finish rendering */
	Liferay.on('allPortletsReady', function () {
		setTimeout(initLoginSwitcher, 300);
	});
})();
</aui:script>

<script>
function verifyOtpForm() {
    var ns    = '<portlet:namespace />';
    var email = document.getElementById(ns + 'emailAddress').value;
    var otp   = document.getElementById(ns + 'otpField').value;

    if (!email || !otp) {
        alert("Please enter both Email and OTP.");
        return;
    }

    var form = document.createElement('form');
    form.method = 'POST';
    form.action = '<%= verifyOtpURL.toString() %>';

    var emailInput = document.createElement('input');
    emailInput.type  = 'hidden';
    emailInput.name  = ns + 'emailAddress';
    emailInput.value = email;
    form.appendChild(emailInput);

    var otpInput = document.createElement('input');
    otpInput.type  = 'hidden';
    otpInput.name  = ns + 'otp';
    otpInput.value = otp;
    form.appendChild(otpInput);

    document.body.appendChild(form);
    form.submit();
}

function submitSendOtpForm() {
    var ns    = '<portlet:namespace />';
    var email = document.getElementById(ns + 'emailAddress').value;

    if (!email) {
        alert("Please enter an email.");
        return;
    }

    var xhr = new XMLHttpRequest();
    xhr.open('POST', '<%= sendOtpURL.toString() %>', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            var otpField = document.getElementById(ns + 'otpField');
            if (otpField) otpField.style.display = '';
        } else {
            alert("Failed to send OTP. Please try again.");
        }
    };
    xhr.onerror = function () {
        alert("Failed to send OTP. Please try again.");
    };
    xhr.send(encodeURIComponent(ns + 'emailAddress') + '=' + encodeURIComponent(email));
}

function submitLoginActionViaJQuery() {
    var ns       = '<portlet:namespace />';
    var loginURL = '<%= loginURL.toString() %>';

    var loginVal    = document.getElementById(ns + 'login')    ? document.getElementById(ns + 'login').value    : '';
    var passwordVal = document.getElementById(ns + 'password') ? document.getElementById(ns + 'password').value : '';

    var form = document.createElement('form');
    form.method = 'POST';
    form.action = loginURL;

    function addHidden(name, value) {
        var input = document.createElement('input');
        input.type  = 'hidden';
        input.name  = name;
        input.value = value;
        form.appendChild(input);
    }

    addHidden(ns + 'login',    loginVal);
    addHidden(ns + 'password', passwordVal);
    addHidden(ns + 'redirect', window.location.href);

    document.body.appendChild(form);
    form.submit();
}
</script>

	</c:otherwise>
</c:choose>
