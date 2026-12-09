---
title: Connected services
lead: Connected and suggested agency services for a signed-in account.
---

## Connected services

Connected services use elevated panels; suggested services use a flat panel.
"More ways to use your account" always lists every partner agency. "Your connected services"
sits above it only when the account has at least one connected agency.
Each row uses the shared Agency Seal component. [Dashboard home]({{ site.baseurl }}/dashboard-home/)
shows these same lists below the page greeting. Both examples use sample account data.

{% capture example %}
<div class="dashboard-home connected-services-page">
  {% include helpers/connected-services.html %}
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}

## Without connected services

When the account has no connected agencies, omit the "Your connected services" section and show
only "More ways to use your account".

{% capture example %}
<div class="dashboard-home connected-services-page">
  {% include helpers/connected-services.html connected=false %}
</div>
{% endcapture %}
{% include helpers/code-example.html code=example %}
