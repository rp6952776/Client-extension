<%@page import="java.io.Serializable"%>
<%@page import="java.util.Map"%>
<%@page import="com.liferay.portal.kernel.util.ParamUtil"%>
<%@page import="com.liferay.object.service.ObjectEntryLocalServiceUtil"%>
<%@page import="com.liferay.object.model.ObjectEntry"%>
<%@ include file="/init.jsp"%>

<portlet:actionURL name="/edit/employee" var="editEmployeeURL" />
<portlet:renderURL var="backURL">
    <portlet:param name="mvcRenderCommandName" value="/back" />
</portlet:renderURL>

<h2 class="mb-4">Edit Contact Form</h2>

<%
	ObjectEntry objectEntry = (ObjectEntry) request.getAttribute("objectEntry");
	Map<String, Serializable> values = objectEntry.getValues();

%>

<aui:form action="<%= editEmployeeURL %>" method="post" enctype="multipart/form-data">
	<aui:input type="hidden" name="objectEntryId" value="<%= objectEntry.getObjectEntryId() %>" />

	<aui:fieldset>
		<aui:input name="firstName" label="First Name" required="true"
			value="<%= (objectEntry != null) ? String.valueOf(objectEntry.getValues().getOrDefault("firstName", "")) : "" %>" />

		<aui:input name="lastName" label="Last Name" required="true"
			value="<%= (objectEntry != null) ? String.valueOf(objectEntry.getValues().getOrDefault("lastName", "")) : "" %>" />

		<aui:input name="mobileNumber" label="Mobile Number" required="true"
			value="<%= (objectEntry != null) ? String.valueOf(objectEntry.getValues().getOrDefault("mobileNumber", "")) : "" %>" />

		<aui:input name="address" label="Address" type="textarea" required="true"
			value="<%= (objectEntry != null) ? String.valueOf(objectEntry.getValues().getOrDefault("address", "")) : "" %>" />

		<aui:input name="email" label="Email" required="true"
			value="<%= (objectEntry != null) ? String.valueOf(objectEntry.getValues().getOrDefault("email", "")) : "" %>" />
		
		<div class="mt-3 justify-content-start align-items-center gap-2">
			<aui:button type="submit" value="Update" cssClass="btn-primary" />
			<a href="<%= backURL %>" class="btn btn-secondary">Back</a>
		</div>
	</aui:fieldset>
</aui:form>