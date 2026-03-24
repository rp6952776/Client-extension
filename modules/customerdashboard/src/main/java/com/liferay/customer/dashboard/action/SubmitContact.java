package com.liferay.customer.dashboard.action;

import com.liferay.customer.dashboard.constants.CustomerdashboardPortletKeys;
import com.liferay.document.library.kernel.service.DLAppServiceUtil;
import com.liferay.object.model.ObjectDefinition;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectDefinitionLocalServiceUtil;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.exception.PortalException;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCActionCommand;
import com.liferay.portal.kernel.repository.model.FileEntry;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextFactory;
import com.liferay.portal.kernel.servlet.SessionMessages;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.upload.UploadPortletRequest;
import com.liferay.portal.kernel.util.ParamUtil;
import com.liferay.portal.kernel.util.PortalUtil;
import com.liferay.portal.kernel.util.WebKeys;

import java.io.File;
import java.io.Serializable;
import java.util.HashMap;
import java.util.Map;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;
import javax.portlet.PortletException;

import org.osgi.service.component.annotations.Component;

@Component(property = { "javax.portlet.name=" + CustomerdashboardPortletKeys.CUSTOMERDASHBOARD,
		"mvc.command.name=/submit/contact" }, service = MVCActionCommand.class)
public class SubmitContact implements MVCActionCommand {

	private Log log = LogFactoryUtil.getLog(SubmitContact.class);

	@Override
	public boolean processAction(ActionRequest actionRequest, ActionResponse actionResponse) throws PortletException {

		String firstName = ParamUtil.getString(actionRequest, "firstName");
		String lastName = ParamUtil.getString(actionRequest, "lastName");
		String address = ParamUtil.getString(actionRequest, "address");
		long mobileNumber = ParamUtil.getLong(actionRequest, "mobileNumber");
		UploadPortletRequest uploadRequest = PortalUtil.getUploadPortletRequest(actionRequest);

		File file = uploadRequest.getFile("file");
		String fileName = uploadRequest.getFileName("file");
		String contentType = uploadRequest.getContentType("file");

		ThemeDisplay themeDisplay = (ThemeDisplay) actionRequest.getAttribute(WebKeys.THEME_DISPLAY);
		FileEntry fileEntry = null;
		try {
			ServiceContext serviceContexts = ServiceContextFactory.getInstance(actionRequest);
			serviceContexts.setAddGroupPermissions(true);
			serviceContexts.setAddGuestPermissions(false);

			fileEntry = DLAppServiceUtil.addFileEntry(themeDisplay.getScopeGroupId(), 33690L, fileName, contentType,
					fileName, "", "", file, serviceContexts);

			log.info("----------------------file entryid-------------------" + fileEntry);

			ObjectDefinition objectDefinition = ObjectDefinitionLocalServiceUtil
					.fetchObjectDefinitionByExternalReferenceCode(CustomerdashboardPortletKeys.ExternalRefrenceCode,
							themeDisplay.getCompanyId());

			Map<String, Serializable> values = new HashMap<>();
			values.put("firstName", firstName);
			values.put("lastName", lastName);
			values.put("mobileNumber", mobileNumber);
			values.put("address", address);
			values.put("file", fileEntry.getFileEntryId());

			ServiceContext serviceContext = ServiceContextFactory.getInstance(actionRequest);
			serviceContext.setAddGroupPermissions(true);
			serviceContext.setAddGuestPermissions(false);

			ObjectEntry objectEntry = ObjectEntryLocalServiceUtil.addObjectEntry(themeDisplay.getUserId(),
					themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), values, serviceContext);
			log.info("----------successfully added---------" + objectEntry);

			
			SessionMessages.add(actionRequest, "Successfully Add");
			SessionMessages.add(actionRequest,
					PortalUtil.getPortletId(actionRequest) + SessionMessages.KEY_SUFFIX_HIDE_DEFAULT_ERROR_MESSAGE);
			actionRequest.setAttribute("MVCRenderCommand", "/back");
		} catch (PortalException e) {
			e.printStackTrace();
		}

		return true;
	}

}
