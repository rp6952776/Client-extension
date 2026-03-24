package loginportlet.action;

import com.liferay.mail.kernel.model.MailMessage;
import com.liferay.mail.kernel.service.MailServiceUtil;
import com.liferay.object.model.ObjectDefinition;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectDefinitionLocalServiceUtil;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.dao.orm.QueryUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.model.User;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCResourceCommand;
import com.liferay.portal.kernel.security.auth.PrincipalThreadLocal;
import com.liferay.portal.kernel.security.permission.PermissionChecker;
import com.liferay.portal.kernel.security.permission.PermissionCheckerFactoryUtil;
import com.liferay.portal.kernel.security.permission.PermissionThreadLocal;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextFactory;
import com.liferay.portal.kernel.service.UserLocalServiceUtil;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.util.ParamUtil;
import com.liferay.portal.kernel.util.WebKeys;

import java.io.Serializable;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import javax.mail.internet.InternetAddress;
import javax.portlet.PortletException;
import javax.portlet.ResourceRequest;
import javax.portlet.ResourceResponse;

import org.osgi.service.component.annotations.Component;

@Component(immediate = true, property = { "javax.portlet.name=com_liferay_login_web_portlet_LoginPortlet",
		"mvc.command.name=/send/otp" }, service = MVCResourceCommand.class)
public class SendOtpAction implements MVCResourceCommand {

	private static final Log _log = LogFactoryUtil.getLog(SendOtpAction.class);

	@Override
	public boolean serveResource(ResourceRequest resourceRequest, ResourceResponse resourceResponse)
			throws PortletException {
		String emailAddress = ParamUtil.getString(resourceRequest, "emailAddress");

		_log.info("---------------email Address--------------" + emailAddress);

		if (emailAddress == null || emailAddress.isEmpty()) {
			_log.error("Email address is missing");
			return false;
		}

		ThemeDisplay themeDisplay = (ThemeDisplay) resourceRequest.getAttribute(WebKeys.THEME_DISPLAY);

		String otp = generateOtp();

		try {
			InternetAddress fromAddress = new InternetAddress("raj.ptridhyatech@gmail.com", "Admin");
			InternetAddress toAddress = new InternetAddress(emailAddress);

			String subject = "Your OTP Code";
			String body = "Dear user,\n\nYour One-Time Password (OTP) is: " + otp
					+ "\n\nPlease do not share it with anyone.\n\nThanks,\nSupport Team";

			MailMessage mailMessage = new MailMessage(fromAddress, toAddress, subject, body, false);

			addOrUpdateObjectEntry(themeDisplay, emailAddress, otp, resourceRequest);
			MailServiceUtil.sendEmail(mailMessage);

		} catch (Exception e) {
			_log.error("Failed to send OTP email", e);
			return false;
		}

		return true;
	}

	private String generateOtp() {
		int otp = (int) (Math.random() * 900000) + 100000;
		return String.valueOf(otp);
	}

	private ObjectEntry addOrUpdateObjectEntry(ThemeDisplay themeDisplay, String emailAddress, String otp,
			ResourceRequest resourceRequest) {

		try {
			User user = UserLocalServiceUtil.getUserByEmailAddress(themeDisplay.getCompanyId(), emailAddress);

			ObjectDefinition objectDefinition = ObjectDefinitionLocalServiceUtil
					.fetchObjectDefinitionByExternalReferenceCode("da718de1-c2bc-91a1-bf1e-49c88b87b041",
							themeDisplay.getCompanyId());

			Map<String, Serializable> values = new HashMap<>();
			values.put("userCustomerId", user.getUserId());
			values.put("otp", otp);

			ServiceContext serviceContext = ServiceContextFactory.getInstance(resourceRequest);
			serviceContext.setAddGroupPermissions(true);
			serviceContext.setAddGuestPermissions(false);

			User adminUser = UserLocalServiceUtil.getUserByScreenName(themeDisplay.getCompanyId(), "test");
			PrincipalThreadLocal.setName(adminUser.getUserId());
			PermissionChecker permissionChecker = PermissionCheckerFactoryUtil.create(adminUser);
			PermissionThreadLocal.setPermissionChecker(permissionChecker);

			List<ObjectEntry> existingEntries = ObjectEntryLocalServiceUtil.getObjectEntries(
					themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), // objectDefinitionId
					QueryUtil.ALL_POS, QueryUtil.ALL_POS // Get all entries
			);

			ObjectEntry matchedEntry = null;
			for (ObjectEntry entry : existingEntries) {
				Map<String, Serializable> entryValues = entry.getValues();

				if (entryValues.get("userCustomerId") != null
						&& entryValues.get("userCustomerId").toString().equals(String.valueOf(user.getUserId()))) {

					matchedEntry = entry;
					break;
				}
			}

			ObjectEntry resultEntry;
			if (matchedEntry != null) {

				long objectEntryId = matchedEntry.getObjectEntryId();
				resultEntry = ObjectEntryLocalServiceUtil.updateObjectEntry(adminUser.getUserId(), objectEntryId,
						values, serviceContext);

				_log.info("Updated existing Object Entry with ID: " + objectEntryId);
			} else {

				resultEntry = ObjectEntryLocalServiceUtil.addObjectEntry(adminUser.getUserId(),
						themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), values,
						serviceContext);

				_log.info("Added new Object Entry.");
			}

			return resultEntry;

		} catch (Exception e) {
			e.printStackTrace();
		}

		return null;
	}

}
