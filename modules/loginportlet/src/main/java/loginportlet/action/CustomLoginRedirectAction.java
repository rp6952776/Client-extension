package loginportlet.action;

import com.liferay.portal.kernel.events.ActionException;
import com.liferay.portal.kernel.events.LifecycleAction;
import com.liferay.portal.kernel.events.LifecycleEvent;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.model.Role;
import com.liferay.portal.kernel.model.User;
import com.liferay.portal.kernel.service.RoleLocalServiceUtil;
import com.liferay.portal.kernel.service.UserLocalServiceUtil;
import com.liferay.portal.kernel.util.PortalUtil;

import java.util.List;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.osgi.service.component.annotations.Component;

@Component(immediate = true, property = { "key=login.events.post" }, service = LifecycleAction.class)
public class CustomLoginRedirectAction implements LifecycleAction {

	private Log log = LogFactoryUtil.getLog(CustomLoginRedirectAction.class);

	@Override
	public void processLifecycleEvent(LifecycleEvent lifecycleEvent) throws ActionException {

		try {

			log.info("------------inside post login--------------");

			HttpServletRequest request = lifecycleEvent.getRequest();
			HttpServletResponse response = lifecycleEvent.getResponse();

			long userId = PortalUtil.getUserId(request);
			User user = UserLocalServiceUtil.getUserById(userId);

			Role employeeRole = RoleLocalServiceUtil.getRole(PortalUtil.getCompanyId(request), "Employee");
			Role adminRole = RoleLocalServiceUtil.getRole(PortalUtil.getCompanyId(request), "Administrator");

			List<Role> userRoles = user.getRoles();

			boolean hasEmployeeRole = userRoles.stream()
					.anyMatch(role -> role.getRoleId() == employeeRole.getRoleId());

			boolean hasAdminRole = userRoles.stream()
					.anyMatch(role -> role.getRoleId() == adminRole.getRoleId());

			// ✅ Admin Redirect
			if (hasAdminRole) {
				String redirectURL = "/web/guest/home";
				response.sendRedirect(redirectURL);
				return;
			}

			// ✅ Employee Redirect
			if (hasEmployeeRole) {
				String redirectURL = "/group/guest/Employee";
				response.sendRedirect(redirectURL);
				return;
			}

		} catch (Exception e) {
			log.info("Invalid Role :::::::::::::");
		}
	}
}
