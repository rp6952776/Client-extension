package com.raj.employee.dashboard.render;

import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCRenderCommand;
import com.liferay.portal.kernel.util.ParamUtil;
import com.raj.employee.dashboard.constants.EmployeedashboardPortletKeys;

import javax.portlet.PortletException;
import javax.portlet.RenderRequest;
import javax.portlet.RenderResponse;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + EmployeedashboardPortletKeys.EMPLOYEEDASHBOARD,
			"mvc.command.name=/editEmployee"
		},
		service = MVCRenderCommand.class
	)
public class EditEmployeeRender implements MVCRenderCommand{

	@Override
	public String render(RenderRequest renderRequest, RenderResponse renderResponse) throws PortletException {
		long id = ParamUtil.getLong(renderRequest, "objectEntryId");
		try {
			ObjectEntry objectEntry = ObjectEntryLocalServiceUtil.getObjectEntry(id);
			
			renderRequest.setAttribute("objectEntry", objectEntry);
		} catch (Exception e) {
			e.printStackTrace();
		}
		return "/editEmployee.jsp";
	}

}
