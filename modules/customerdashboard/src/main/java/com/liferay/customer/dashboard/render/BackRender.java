package com.liferay.customer.dashboard.render;

import com.liferay.customer.dashboard.constants.CustomerdashboardPortletKeys;
import com.liferay.object.model.ObjectDefinition;
import com.liferay.object.model.ObjectEntry;
import com.liferay.object.service.ObjectDefinitionLocalServiceUtil;
import com.liferay.object.service.ObjectEntryLocalServiceUtil;
import com.liferay.portal.kernel.dao.orm.QueryUtil;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.portlet.bridges.mvc.MVCRenderCommand;
import com.liferay.portal.kernel.theme.ThemeDisplay;
import com.liferay.portal.kernel.util.WebKeys;

import java.util.List;

import javax.portlet.PortletException;
import javax.portlet.RenderRequest;
import javax.portlet.RenderResponse;

import org.osgi.service.component.annotations.Component;

@Component(
		property = {
			"javax.portlet.name=" + CustomerdashboardPortletKeys.CUSTOMERDASHBOARD,
			"mvc.command.name=/back"
		},
		service = MVCRenderCommand.class
	)
public class BackRender implements MVCRenderCommand{
	

	@Override
	public String render(RenderRequest renderRequest, RenderResponse renderResponse) throws PortletException {
		
		ThemeDisplay themeDisplay = (ThemeDisplay)renderRequest.getAttribute(WebKeys.THEME_DISPLAY);
		
		ObjectDefinition objectDefinition = ObjectDefinitionLocalServiceUtil.fetchObjectDefinitionByExternalReferenceCode(CustomerdashboardPortletKeys.ExternalRefrenceCode, themeDisplay.getCompanyId());
		
		List<ObjectEntry> objectEntry = ObjectEntryLocalServiceUtil.getObjectEntries(themeDisplay.getScopeGroupId(), objectDefinition.getObjectDefinitionId(), QueryUtil.ALL_POS, QueryUtil.ALL_POS);
		
		renderRequest.setAttribute("objectEntries", objectEntry);
		
		return "/view.jsp";
	}

}
