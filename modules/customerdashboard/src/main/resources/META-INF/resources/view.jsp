<%@page import="com.liferay.portal.kernel.util.ListUtil"%>
<%@page import="java.util.List"%>
<%@page import="com.liferay.object.model.ObjectEntry"%>
<%@ include file="/init.jsp"%>

<%
List<ObjectEntry> objectEntries = (List<ObjectEntry>) request.getAttribute("objectEntries");
%>

<liferay-ui:success key="Successfully Add" message="Contact submitted successfully." />
<liferay-ui:success key="updated" message="Contact updated successfully." />
<portlet:renderURL var="addDataURL">
		<portlet:param name="mvcPath" value="/addContact.jsp" />
	</portlet:renderURL>

	<div class="mb-5">
		<a href="<%=addDataURL%>" class="btn  btn-primary btn-default">
			Add Contact </a>
	</div>


<liferay-ui:search-container total="<%=objectEntries.size()%>"
	var="searchContainer" delta="3" deltaConfigurable="true">
	<emptyResultsMessage ="Oops. There Are No Users To Display, Please addUsers">
	<liferay-ui:search-container-results results="<%=ListUtil.subList(objectEntries, searchContainer.getStart(),searchContainer.getEnd())%>" /> <liferay-ui:search-container-row
		className="com.liferay.object.model.ObjectEntry"
		modelVar="objectEntry">
		<liferay-ui:search-container-column-text name="Id"
			value="<%=String.valueOf(objectEntry.getObjectEntryId())%>" />
		<liferay-ui:search-container-column-text name="FirstName"
			value="<%=String.valueOf(objectEntry.getValues().getOrDefault(\"firstName\",\"\"))%>" />
		<liferay-ui:search-container-column-text name="LastName"
			value="<%=String.valueOf(objectEntry.getValues().getOrDefault(\"lastName\",\"\"))%>" />
		<liferay-ui:search-container-column-text name="Address"
			value="<%=String.valueOf(objectEntry.getValues().getOrDefault(\"address\",\"\"))%>" />
		<liferay-ui:search-container-column-text name="Mobile"
			value="<%=String.valueOf(objectEntry.getValues().getOrDefault(\"mobileNumber\",\"\"))%>" />
		<liferay-ui:search-container-column-text name="File"
			value="<%=String.valueOf(objectEntry.getValues().getOrDefault(\"file\",\"\"))%>" />
		<liferay-ui:search-container-column-text name="Actions">
    
    		<portlet:renderURL var="editContactURL">
			    <portlet:param name="mvcRenderCommandName" value="/editContact" />
			    <portlet:param name="objectEntryId" value="<%= String.valueOf(objectEntry.getObjectEntryId()) %>" />
			</portlet:renderURL>
    		
		    <a href="<%= editContactURL %>" class="btn btn-sm btn-warning">
			    Edit
			</a>

			<portlet:resourceURL id="/delete/contact" var="deleteContactURL" />
		    <a href="javascript:void(0);" 
			   class="btn btn-sm btn-danger delete-contact-btn" 
			   data-entry-id="<%= objectEntry.getObjectEntryId() %>" 
			   data-url="<%= deleteContactURL.toString() %>">
			    Delete
			</a>
		
		</liferay-ui:search-container-column-text>
	</liferay-ui:search-container-row> 
  <liferay-ui:search-iterator />
</liferay-ui:search-container>

<script>
AUI().ready(function() {
    $('.delete-contact-btn').on('click', function() {
        if (!confirm('Are you sure you want to delete this contact?')) return;

        var entryId = $(this).data('entry-id');
        var url = $(this).data('url');

        var data = {};
        data['<portlet:namespace/>objectEntryId'] = entryId;

        $.ajax({
            url: url,
            type: 'POST',
            data: data,
            success: function(response) {
                alert('Contact deleted successfully.');
                location.reload();
            },
            error: function(xhr) {
                alert('Failed to delete contact.');
            }
        });
    });
});
</script>

