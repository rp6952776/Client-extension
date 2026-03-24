package loginportlet.action;

import com.liferay.object.model.ObjectDefinition;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectDefinitionLocalServiceUtil;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.dao.orm.QueryUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.model.Role;
import com.liferay.portal.kernel.model.User;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCActionCommand;
import com.liferay.portal.kernel.service.RoleLocalServiceUtil;
import com.liferay.portal.kernel.service.UserLocalServiceUtil;
import com.liferay.portal.kernel.servlet.SessionErrors;
import com.liferay.portal.kernel.servlet.SessionMessages;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.util.ParamUtil;
import com.liferay.portal.kernel.util.PortalUtil;
import com.liferay.portal.kernel.util.Validator;
import com.liferay.portal.kernel.util.WebKeys;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;
import javax.portlet.PortletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

import org.osgi.service.component.annotations.Component;

@Component(immediate = true, property = { "javax.portlet.name=com_liferay_login_web_portlet_LoginPortlet",
		"mvc.command.name=/verify/otp" }, service = MVCActionCommand.class)
public class VerifyOtpAction implements MVCActionCommand {

	private static final Log log = LogFactoryUtil.getLog(VerifyOtpAction.class);

	@Override
	public boolean processAction(ActionRequest actionRequest, ActionResponse actionResponse) throws PortletException {

		ThemeDisplay themeDisplay = (ThemeDisplay) actionRequest.getAttribute(WebKeys.THEME_DISPLAY);

		String emailAddress = ParamUtil.getString(actionRequest, "emailAddress");
		int otp = ParamUtil.getInteger(actionRequest, "otp");

		try {
			User user = UserLocalServiceUtil.getUserByEmailAddress(themeDisplay.getCompanyId(), emailAddress);
			long userId = user.getUserId();

			Role customerRole = RoleLocalServiceUtil.getRole(PortalUtil.getCompanyId(actionRequest), "Customer");
			List<Role> userRoles = user.getRoles();
			boolean hasCustomerRole = userRoles.stream().anyMatch(role -> role.getRoleId() == customerRole.getRoleId());

			if (!hasCustomerRole) {
				SessionErrors.add(actionRequest, "invalidEmail");
				SessionMessages.add(actionRequest,
						PortalUtil.getPortletId(actionRequest) + SessionMessages.KEY_SUFFIX_HIDE_DEFAULT_ERROR_MESSAGE);
				actionRequest.setAttribute("loginType", "customer");
				return false;
			}

			boolean successOtp = isOtpValid(emailAddress, userId, otp, themeDisplay);
			if (successOtp) {
				HttpServletRequest httpServletRequest = PortalUtil
						.getOriginalServletRequest(PortalUtil.getHttpServletRequest(actionRequest));

				HttpSession session = httpServletRequest.getSession();
				session.setAttribute(WebKeys.USER_ID, user.getUserId());

				String redirectURL = PortalUtil.getPortalURL(httpServletRequest) + "/group/guest/customer";
				log.info("-----------redirect url------------" + redirectURL);
				actionResponse.sendRedirect(redirectURL);

			} else {
				SessionErrors.add(actionRequest, "invalidOtp");
				SessionMessages.add(actionRequest,
						PortalUtil.getPortletId(actionRequest) + SessionMessages.KEY_SUFFIX_HIDE_DEFAULT_ERROR_MESSAGE);
				actionRequest.setAttribute("loginType", "customer");
				log.info("------------invalid otp----------------");
			}
		} catch (Exception e) {
			e.printStackTrace();
		}

		return true;
	}

	private boolean isOtpValid(String emailAddress, long userId, int otp, ThemeDisplay themeDisplay) {
		try {
			ObjectDefinition objectDefinition = ObjectDefinitionLocalServiceUtil
					.fetchObjectDefinitionByExternalReferenceCode("da718de1-c2bc-91a1-bf1e-49c88b87b041",
							themeDisplay.getCompanyId());

			List<ObjectEntry> objectEntries = ObjectEntryLocalServiceUtil.getObjectEntries(
					themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), QueryUtil.ALL_POS,
					QueryUtil.ALL_POS);

			for (ObjectEntry objectEntry : objectEntries) {
				Map<String, Serializable> values = objectEntry.getValues();

				Serializable userCustomerIdVal = values.get("userCustomerId");
				Serializable otpVal = values.get("otp");

				if (Validator.isNotNull(userCustomerIdVal) && Validator.isNotNull(otpVal)) {
					long storedUserId = Long.parseLong(userCustomerIdVal.toString());
					int storedOtp = Integer.parseInt(otpVal.toString());

					if (storedUserId == userId && storedOtp == otp) {
						log.info("OTP verification successful for ObjectEntry ID: " + objectEntry.getObjectEntryId());
						return true;
					}
				}
			}
		} catch (Exception e) {
			log.error("Error validating OTP: ", e);
		}

		return false;
	}

	
}
