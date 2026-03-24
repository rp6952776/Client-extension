package com.raj.employee.dashboard.resource;

import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCResourceCommand;
import com.liferay.portal.kernel.util.ParamUtil;
import com.raj.employee.dashboard.constants.EmployeedashboardPortletKeys;

import javax.portlet.PortletException;
import javax.portlet.ResourceRequest;
import javax.portlet.ResourceResponse;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + EmployeedashboardPortletKeys.EMPLOYEEDASHBOARD,
			"mvc.command.name=/delete/employee"
		},
		service = MVCResourceCommand.class
	)
public class DeleteEmployee implements MVCResourceCommand{

	private Log log = LogFactoryUtil.getLog(DeleteEmployee.class);
	
	@Override
	public boolean serveResource(ResourceRequest resourceRequest, ResourceResponse resourceResponse)
			throws PortletException {
		try {
			long objectEntryId = ParamUtil.getLong(resourceRequest, "objectEntryId");
			
			ObjectEntryLocalServiceUtil.deleteObjectEntry(objectEntryId);
			
			log.info("--------------Employee Deleted Successfully-----------");
		} catch (Exception e) {
			log.error("----------------Employee Not Deleted-----------------------");
			e.printStackTrace();
		}
		
		return false;
	}

}
