package com.raj.employee.dashboard.action;

import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCActionCommand;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextFactory;
import com.liferay.portal.kernel.servlet.SessionMessages;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.util.ParamUtil;
import com.liferay.portal.kernel.util.PortalUtil;
import com.liferay.portal.kernel.util.WebKeys;
import com.raj.employee.dashboard.constants.EmployeedashboardPortletKeys;

import java.io.Serializable;
import java.util.HashMap;
import java.util.Map;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;
import javax.portlet.PortletException;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + EmployeedashboardPortletKeys.EMPLOYEEDASHBOARD,
			"mvc.command.name=/edit/employee"
		},
		service = MVCActionCommand.class
	)
public class UpdateEmployee implements MVCActionCommand{

	private Log log = LogFactoryUtil.getLog(UpdateEmployee.class);
	
	@Override
	public boolean processAction(ActionRequest actionRequest, ActionResponse actionResponse) throws PortletException {
		
		try {
			long objectEntryId = ParamUtil.getLong(actionRequest, "objectEntryId");
			String firstName = ParamUtil.getString(actionRequest, "firstName");
			String lastName = ParamUtil.getString(actionRequest, "lastName");
			String address = ParamUtil.getString(actionRequest, "address");
			long mobileNumber = ParamUtil.getLong(actionRequest, "mobileNumber");
			String email = ParamUtil.getString(actionRequest, "email");
			
			ThemeDisplay themeDisplay = (ThemeDisplay) actionRequest.getAttribute(WebKeys.THEME_DISPLAY);
			
			Map<String, Serializable> values = new HashMap<>();
			values.put("firstName", firstName);
			values.put("lastName", lastName);
			values.put("mobileNumber", mobileNumber);
			values.put("address", address);
			values.put("email", email);

			ServiceContext serviceContext = ServiceContextFactory.getInstance(actionRequest);
			serviceContext.setAddGroupPermissions(true);
			serviceContext.setAddGuestPermissions(false);

			ObjectEntry objectEntry = ObjectEntryLocalServiceUtil.updateObjectEntry(themeDisplay.getUserId(),
					 objectEntryId, values, serviceContext);
			SessionMessages.add(actionRequest, "updated");
			SessionMessages.add(actionRequest,
					PortalUtil.getPortletId(actionRequest) + SessionMessages.KEY_SUFFIX_HIDE_DEFAULT_ERROR_MESSAGE);
			actionRequest.setAttribute("MVCRenderCommand", "/back");
		} catch (Exception e) {
			log.error("-----------employee Not Updated-------------");
		}
		
		return true;
	}

}
