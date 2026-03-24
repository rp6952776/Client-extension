<%@page import="com.liferay.portal.kernel.util.ListUtil"%>
<%@page import="java.util.List"%>
<%@page import="com.liferay.object.model.ObjectEntry"%>
<%@ include file="/init.jsp" %>

<%
List<ObjectEntry> objectEntries = (List<ObjectEntry>) request.getAttribute("objectEntries");
%>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');

  :root {
    --tf-bg:      #0a0c10;
    --tf-surface: #10131a;
    --tf-border:  rgba(255,255,255,0.07);
    --tf-accent:  #5b6cf9;
    --tf-accent2: #06d6a0;
    --tf-warn:    #f59e0b;
    --tf-danger:  #f87171;
    --tf-text:    #e8eaf0;
    --tf-muted:   #7a7f96;
  }

  .tf-wrap {
    background: var(--tf-bg);
    min-height: 100vh;
    padding: 32px 40px 60px;
    font-family: 'Inter', sans-serif;
    color: var(--tf-text);
  }

  /* Page header */
  .tf-label {
    font-size: 11px; font-weight: 600; letter-spacing: .12em;
    color: var(--tf-accent); text-transform: uppercase;
    display: flex; align-items: center; gap: 8px; margin-bottom: 6px;
  }
  .tf-label::before {
    content: ''; display: inline-block; width: 24px; height: 2px;
    background: linear-gradient(90deg, var(--tf-accent), var(--tf-accent2));
    border-radius: 2px;
  }
  .tf-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 32px; font-weight: 700; letter-spacing: -.5px;
    color: var(--tf-text); margin: 0 0 6px;
  }
  .tf-title span { color: var(--tf-accent); }
  .tf-sub { font-size: 13px; color: var(--tf-muted); margin-bottom: 28px; }
  .tf-count {
    display: inline-flex; align-items: center;
    background: rgba(91,108,249,.15); color: var(--tf-accent);
    border: 1px solid rgba(91,108,249,.3); border-radius: 20px;
    padding: 2px 10px; font-size: 12px; font-weight: 600;
    margin-left: 10px; vertical-align: middle;
  }

  /* Success alert */
  .portlet-msg-success, .alert-success {
    background: rgba(6,214,160,.08) !important;
    border: 1px solid rgba(6,214,160,.25) !important;
    border-radius: 12px !important; color: var(--tf-accent2) !important;
    padding: 12px 16px !important; font-size: 13px !important;
    margin-bottom: 20px !important;
  }

  /* Action buttons */
  .tf-actions { display: flex; gap: 10px; margin-bottom: 28px; flex-wrap: wrap; }
  .tf-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 10px 20px; border-radius: 10px; font-size: 13px;
    font-weight: 600; font-family: 'Inter', sans-serif;
    cursor: pointer; text-decoration: none !important; border: none;
    transition: all .18s ease; white-space: nowrap;
  }
  .tf-btn-primary {
    background: linear-gradient(135deg, var(--tf-accent), #4a5be8);
    color: #fff !important; box-shadow: 0 4px 16px rgba(91,108,249,.3);
  }
  .tf-btn-primary:hover {
    transform: translateY(-1px); box-shadow: 0 8px 24px rgba(91,108,249,.45);
    color: #fff !important;
  }
  .tf-btn-secondary {
    background: rgba(255,255,255,.05); color: var(--tf-text) !important;
    border: 1px solid var(--tf-border);
  }
  .tf-btn-secondary:hover {
    background: rgba(255,255,255,.09);
    border-color: rgba(91,108,249,.4); color: var(--tf-text) !important;
  }

  /* ── Table card ── */
  .tf-table-card {
    background: var(--tf-surface);
    border: 1px solid var(--tf-border);
    border-radius: 16px; overflow: hidden;
  }

  /*
   * NUCLEAR OVERRIDE — beats Liferay Bootstrap specificity
   * Targets every combination Liferay uses for striped/hover rows
   */

  /* Force ALL text inside the card dark */
  .tf-table-card,
  .tf-table-card table,
  .tf-table-card tr,
  .tf-table-card th,
  .tf-table-card td {
    color: #e8eaf0 !important;
  }

  /* Table base */
  .tf-table-card table {
    width: 100% !important;
    border-collapse: collapse !important;
    margin: 0 !important;
    background: #10131a !important;
  }

  /* All TR backgrounds — covers odd/even/active/selected/hover */
  .tf-table-card tr,
  .tf-table-card thead tr,
  .tf-table-card tbody tr,
  .tf-table-card tfoot tr,
  .tf-table-card table tr,
  .tf-table-card table thead tr,
  .tf-table-card table tbody tr,
  .tf-table-card .table-striped > tbody > tr:nth-of-type(odd),
  .tf-table-card .table-striped > tbody > tr:nth-of-type(even),
  .tf-table-card .table > tbody > tr.active > td,
  .tf-table-card .table > tbody > tr.active > th,
  .tf-table-card table > tbody > tr.active > td,
  .tf-table-card table > tbody > tr.active > th,
  .tf-table-card .table-hover > tbody > tr:hover > td,
  .tf-table-card .table-hover > tbody > tr:hover > th {
    background: #10131a !important;
    border-bottom: 1px solid rgba(255,255,255,0.07) !important;
  }

  /* Header row */
  .tf-table-card thead tr,
  .tf-table-card table thead tr {
    background: rgba(255,255,255,0.04) !important;
  }

  /* Hover row */
  .tf-table-card tbody tr:hover,
  .tf-table-card table tbody tr:hover {
    background: rgba(91,108,249,0.07) !important;
  }

  /* Last row no border */
  .tf-table-card tbody tr:last-child,
  .tf-table-card table tbody tr:last-child {
    border-bottom: none !important;
  }

  /* TH */
  .tf-table-card th,
  .tf-table-card thead th,
  .tf-table-card table th,
  .tf-table-card table thead th {
    padding: 14px 18px !important;
    font-size: 11px !important; font-weight: 600 !important;
    letter-spacing: .08em !important; text-transform: uppercase !important;
    color: #7a7f96 !important;
    background: rgba(255,255,255,0.04) !important;
    border: none !important; border-top: none !important;
    white-space: nowrap !important;
  }

  /* TD — force on every possible selector */
  .tf-table-card td,
  .tf-table-card tbody td,
  .tf-table-card table td,
  .tf-table-card table tbody td,
  .tf-table-card .table td,
  .tf-table-card .table tbody td,
  .tf-table-card .table > tbody > tr > td,
  .tf-table-card table > tbody > tr > td,
  .tf-table-card .table-striped > tbody > tr > td,
  .tf-table-card .table-hover > tbody > tr > td {
    padding: 15px 18px !important;
    font-size: 13px !important;
    color: #e8eaf0 !important;
    background: transparent !important;
    border: none !important;
    border-top: none !important;
    vertical-align: middle !important;
  }

  /* ID column muted */
  .tf-table-card tbody td:first-child,
  .tf-table-card table tbody td:first-child {
    font-family: 'Space Grotesk', sans-serif !important;
    font-size: 12px !important;
    color: #7a7f96 !important;
    font-weight: 500 !important;
  }

  /* Action cell */
  .tf-action-cell { display: flex; gap: 8px; align-items: center; }

  /* Edit button */
  .btn-warning.btn-sm,
  .tf-table-card .btn-warning {
    display: inline-flex !important; align-items: center !important;
    gap: 5px !important; padding: 6px 13px !important;
    font-size: 12px !important; font-weight: 600 !important;
    border-radius: 8px !important; border: none !important;
    background: rgba(245,158,11,.12) !important; color: #f59e0b !important;
    transition: all .15s !important; text-decoration: none !important;
  }
  .btn-warning.btn-sm:hover,
  .tf-table-card .btn-warning:hover {
    background: rgba(245,158,11,.22) !important; color: #f59e0b !important;
    transform: translateY(-1px); text-decoration: none !important;
  }

  /* Delete button */
  .btn-danger.btn-sm,
  .tf-table-card .btn-danger {
    display: inline-flex !important; align-items: center !important;
    gap: 5px !important; padding: 6px 13px !important;
    font-size: 12px !important; font-weight: 600 !important;
    border-radius: 8px !important; border: none !important;
    background: rgba(248,113,113,.10) !important; color: #f87171 !important;
    transition: all .15s !important; text-decoration: none !important; cursor: pointer !important;
  }
  .btn-danger.btn-sm:hover,
  .tf-table-card .btn-danger:hover {
    background: rgba(248,113,113,.20) !important; color: #f87171 !important;
    transform: translateY(-1px); text-decoration: none !important;
  }

  /* Pagination */
  .search-paginator, .pagination-bar, .lfr-pagination-bar {
    padding: 16px 20px !important; border-top: 1px solid rgba(255,255,255,.07) !important;
    background: rgba(255,255,255,.02) !important;
    display: flex !important; align-items: center !important;
    justify-content: space-between !important; flex-wrap: wrap !important; gap: 10px !important;
  }
  .search-paginator .page-link, .pagination .page-link {
    background: rgba(255,255,255,.05) !important;
    border: 1px solid rgba(255,255,255,.07) !important;
    color: #e8eaf0 !important; border-radius: 8px !important;
    padding: 6px 12px !important; font-size: 13px !important;
    transition: all .15s !important; margin: 0 2px !important;
    text-decoration: none !important;
  }
  .search-paginator .page-item.active .page-link,
  .pagination .page-item.active .page-link {
    background: var(--tf-accent) !important;
    border-color: var(--tf-accent) !important; color: #fff !important;
  }
  .search-paginator .page-link:hover, .pagination .page-link:hover {
    background: rgba(91,108,249,.15) !important;
    border-color: rgba(91,108,249,.4) !important; color: #e8eaf0 !important;
  }
  .search-paginator select, .pagination-bar select {
    background: rgba(255,255,255,.05) !important;
    border: 1px solid rgba(255,255,255,.07) !important;
    color: #e8eaf0 !important; border-radius: 8px !important;
    padding: 6px 10px !important; font-size: 13px !important;
  }
</style>

<div class="tf-wrap">

  <liferay-ui:success key="Successfully Add" message="Employee submitted successfully." />
  <liferay-ui:success key="updated" message="Employee updated successfully." />

  <%-- Header --%>
  <div class="tf-label">HR Management</div>
  <h1 class="tf-title">Employee <span>Directory</span></h1>
  <p class="tf-sub">
    Manage and update employee records
    <span class="tf-count"><%= objectEntries != null ? objectEntries.size() : 0 %> total</span>
  </p>

  <%-- Buttons --%>
  <portlet:renderURL var="addDataURL">
    <portlet:param name="mvcPath" value="/addEmployee.jsp" />
  </portlet:renderURL>

  <div class="tf-actions">
    <a href="<%= addDataURL %>" class="tf-btn tf-btn-primary">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add Employee
    </a>
    <a href="http://localhost:8080/group/guest/cx" class="tf-btn tf-btn-secondary">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      Ticket Dashboard
    </a>
  </div>

  <%-- Table --%>
  <div class="tf-table-card">
    <liferay-ui:search-container
      total="<%= objectEntries.size() %>"
      var="searchContainer" delta="3" deltaConfigurable="true"
      emptyResultsMessage="No employees found. Click Add Employee to get started.">

      <liferay-ui:search-container-results
        results="<%= ListUtil.subList(objectEntries, searchContainer.getStart(), searchContainer.getEnd()) %>" />

      <liferay-ui:search-container-row
        className="com.liferay.object.model.ObjectEntry"
        modelVar="objectEntry">

        <liferay-ui:search-container-column-text name="Id"
          value="<%= String.valueOf(objectEntry.getObjectEntryId()) %>" />
        <liferay-ui:search-container-column-text name="First Name"
          value="<%= String.valueOf(objectEntry.getValues().getOrDefault(\"firstName\",\"\")) %>" />
        <liferay-ui:search-container-column-text name="Last Name"
          value="<%= String.valueOf(objectEntry.getValues().getOrDefault(\"lastName\",\"\")) %>" />
        <liferay-ui:search-container-column-text name="Address"
          value="<%= String.valueOf(objectEntry.getValues().getOrDefault(\"address\",\"\")) %>" />
        <liferay-ui:search-container-column-text name="Mobile"
          value="<%= String.valueOf(objectEntry.getValues().getOrDefault(\"mobileNumber\",\"\")) %>" />
        <liferay-ui:search-container-column-text name="Email"
          value="<%= String.valueOf(objectEntry.getValues().getOrDefault(\"email\",\"\")) %>" />

        <liferay-ui:search-container-column-text name="Actions">
          <div class="tf-action-cell">
            <portlet:renderURL var="editEmployeeURL">
              <portlet:param name="mvcRenderCommandName" value="/editEmployee" />
              <portlet:param name="objectEntryId" value="<%= String.valueOf(objectEntry.getObjectEntryId()) %>" />
            </portlet:renderURL>
            <a href="<%= editEmployeeURL %>" class="btn btn-sm btn-warning">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </a>
            <portlet:resourceURL id="/delete/employee" var="deleteEmployeeURL" />
            <a href="javascript:void(0);"
               class="btn btn-sm btn-danger delete-employee-btn"
               data-entry-id="<%= objectEntry.getObjectEntryId() %>"
               data-url="<%= deleteEmployeeURL.toString() %>">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
              Delete
            </a>
          </div>
        </liferay-ui:search-container-column-text>

      </liferay-ui:search-container-row>
      <liferay-ui:search-iterator />
    </liferay-ui:search-container>
  </div>

</div>

<script>
AUI().ready(function() {
  $('.delete-employee-btn').on('click', function() {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    var entryId = $(this).data('entry-id');
    var url = $(this).data('url');
    var data = {};
    data['<portlet:namespace/>objectEntryId'] = entryId;
    $.ajax({
      url: url, type: 'POST', data: data,
      success: function() { alert('Employee deleted successfully.'); location.reload(); },
      error: function() { alert('Failed to delete employee.'); }
    });
  });
});
</script>