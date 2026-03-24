package com.liferay.customer.dashboard.resource;

import com.liferay.customer.dashboard.constants.CustomerdashboardPortletKeys;
import com.liferay.document.library.kernel.service.DLAppServiceUtil;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.exception.PortalException;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCResourceCommand;
import com.liferay.portal.kernel.servlet.SessionMessages;
import com.liferay.portal.kernel.util.ParamUtil;

import java.io.Serializable;
import java.util.Map;

import javax.portlet.PortletException;
import javax.portlet.ResourceRequest;
import javax.portlet.ResourceResponse;

import org.osgi.service.component.annotations.Component;

@Component(property = { "javax.portlet.name=" + CustomerdashboardPortletKeys.CUSTOMERDASHBOARD,
"mvc.command.name=/delete/contact" }, service = MVCResourceCommand.class)
public class DeleteContact implements MVCResourceCommand{

	private Log log = LogFactoryUtil.getLog(DeleteContact.class);
	
	@Override
	public boolean serveResource(ResourceRequest resourceRequest, ResourceResponse resourceResponse)
			throws PortletException {
		
		long objectEntryId = ParamUtil.getLong(resourceRequest, "objectEntryId");
		log.info("---------------id-----------------" + objectEntryId);
		try {
			ObjectEntry onEntry= ObjectEntryLocalServiceUtil.getObjectEntry(objectEntryId);
			Map<String, Serializable> values = onEntry.getValues();
			Object fileValue = values.get("file");
			log.info("-----------file value----------" + fileValue);
			DLAppServiceUtil.deleteFileEntry((long) fileValue);
			ObjectEntryLocalServiceUtil.deleteObjectEntry(objectEntryId);
			SessionMessages.add(resourceRequest, "Deleted");
		} catch (PortalException e) {
			e.printStackTrace();
		}
		return true;
	}

}

