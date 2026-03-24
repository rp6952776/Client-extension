<%@ include file="/init.jsp"%>


<portlet:renderURL var="backURL">
    <portlet:param name="mvcRenderCommandName" value="/back" />
</portlet:renderURL>

<portlet:actionURL name="/submit/employee" var="submitEmployeeURL" />

<h3 class="mb-4">Employee Form</h3>

	<aui:form action="<%= submitEmployeeURL %>" method="post" >
    
    <aui:fieldset>
    
        <aui:input name="firstName" label="First Name" required="true"/>
        
        <aui:input name="lastName" label="Last Name" required="true"/>
        
        <aui:input name="mobileNumber" type="number" label="Mobile Number" required="true"/>
        
        <aui:input name="address" label="Address" type="textarea" required="true"/>
        
        <aui:input name="email" type="text" label="Email" required="true"/>
        
         <div class="mt-3 justify-content-start align-items-center gap-2">
	        <aui:button type="submit" value="Submit" cssClass="btn-primary" />
	        <a href="<%= backURL %>" class="btn btn-secondary">Back</a>
	    </div>
	    
    </aui:fieldset>
</aui:form>
	