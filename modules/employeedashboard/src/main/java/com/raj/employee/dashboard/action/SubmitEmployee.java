package com.raj.employee.dashboard.action;

import com.liferay.object.model.ObjectDefinition;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectDefinitionLocalServiceUtil;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.model.Role;
import com.liferay.portal.kernel.model.User;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCActionCommand;
import com.liferay.portal.kernel.security.SecureRandom;
import com.liferay.portal.kernel.service.RoleLocalServiceUtil;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextFactory;
import com.liferay.portal.kernel.service.UserLocalServiceUtil;
import com.liferay.portal.kernel.servlet.SessionMessages;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.util.LocaleUtil;
import com.liferay.portal.kernel.util.ParamUtil;
import com.liferay.portal.kernel.util.PortalUtil;
import com.liferay.portal.kernel.util.WebKeys;
import com.raj.employee.dashboard.constants.EmployeedashboardPortletKeys;

import java.io.Serializable;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;
import javax.portlet.PortletException;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + EmployeedashboardPortletKeys.EMPLOYEEDASHBOARD,
			"mvc.command.name=/submit/employee"
		},
		service = MVCActionCommand.class
	)
public class SubmitEmployee implements MVCActionCommand{

	private Log log = LogFactoryUtil.getLog(SubmitEmployee.class);
	
	@Override
	public boolean processAction(ActionRequest actionRequest, ActionResponse actionResponse) throws PortletException {
		
		try {
			String firstName = ParamUtil.getString(actionRequest, "firstName");
			String lastName = ParamUtil.getString(actionRequest, "lastName");
			String address = ParamUtil.getString(actionRequest, "address");
			long mobileNumber = ParamUtil.getLong(actionRequest, "mobileNumber");
			String email = ParamUtil.getString(actionRequest, "email");

			ThemeDisplay themeDisplay = (ThemeDisplay) actionRequest.getAttribute(WebKeys.THEME_DISPLAY);

			ObjectDefinition objectDefinition = ObjectDefinitionLocalServiceUtil
					.getObjectDefinitionByExternalReferenceCode(EmployeedashboardPortletKeys.EXTERNALREFRENCECODE,
							themeDisplay.getCompanyId());

			Map<String, Serializable> values = new HashMap<>();
			values.put("firstName", firstName);
			values.put("lastName", lastName);
			values.put("address", address);
			values.put("mobileNumber", mobileNumber);
			values.put("email", email);

			ServiceContext serviceContext = ServiceContextFactory.getInstance(actionRequest);
			serviceContext.setAddGroupPermissions(true);
			serviceContext.setAddGuestPermissions(false);

			ObjectEntry objectEntry = ObjectEntryLocalServiceUtil.addObjectEntry(themeDisplay.getUserId(),
					themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), values, serviceContext);
			log.info("--------------employee Entry------------" + objectEntry.getObjectEntryId());
			
			
			/*
			 * String password = "test@123";
			 * log.info("-----------------Password--------------" + password); User newUser
			 * = UserLocalServiceUtil.addUser(themeDisplay.getUserId(),
			 * themeDisplay.getCompanyId(), false, password, password, false, firstName,
			 * email, LocaleUtil.getDefault(), firstName, "", lastName, 0, 0, false, 1, 1,
			 * 1990, "", 0, null, null, null, null, false, serviceContext);
			 * 
			 * Role customerRole = RoleLocalServiceUtil.getRole(themeDisplay.getCompanyId(),
			 * "Employee"); UserLocalServiceUtil.addRoleUsers(customerRole.getRoleId(), new
			 * long[] { newUser.getUserId() });
			 */
			
			SessionMessages.add(actionRequest, "Successfully Add");
			SessionMessages.add(actionRequest,
					PortalUtil.getPortletId(actionRequest) + SessionMessages.KEY_SUFFIX_HIDE_DEFAULT_ERROR_MESSAGE);
			actionRequest.setAttribute("MVCRenderCommand", "/back");
		} catch (Exception e) {
			log.error("--------------Employee Entry Failed---------------");
			e.printStackTrace();
		}
		
		return true;
	}

	 
   }

