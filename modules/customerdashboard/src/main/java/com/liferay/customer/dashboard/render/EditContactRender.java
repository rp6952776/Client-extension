package com.liferay.customer.dashboard.render;

import com.liferay.customer.dashboard.constants.CustomerdashboardPortletKeys;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.exception.PortalException;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCRenderCommand;
import com.liferay.portal.kernel.util.ParamUtil;

import javax.portlet.PortletException;
import javax.portlet.RenderRequest;
import javax.portlet.RenderResponse;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + CustomerdashboardPortletKeys.CUSTOMERDASHBOARD,
			"mvc.command.name=/editContact"
		},
		service = MVCRenderCommand.class
	)
public class EditContactRender implements MVCRenderCommand{

	@Override
	public String render(RenderRequest renderRequest, RenderResponse renderResponse) throws PortletException {
		Long id = ParamUtil.getLong(renderRequest, "objectEntryId");

		try {
			ObjectEntry objectEntry = ObjectEntryLocalServiceUtil.getObjectEntry(id);
			renderRequest.setAttribute("objectEntry", objectEntry);
		} catch (PortalException e) {
			
			e.printStackTrace();
		}
		

		return "/editContact.jsp";
	}

}
