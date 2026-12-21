(function () {
 'use strict';
 var start = document.body.dataset.contactUrl;
 window.PortfolioHausRoute = function(path,diagnosis) {
  var query = '?path='+encodeURIComponent(path)+'&diagnosis='+encodeURIComponent(diagnosis);
  if(diagnosis==='Deadline Mode' || path==='opportunity') return {offer:'Opportunity inquiry',offerdesc:'Bring the opportunity, required materials, and deadline so we can identify what to tackle first.',cta:'Start an opportunity inquiry',url:start+'?path=opportunity&diagnosis='+encodeURIComponent(diagnosis)};
  if(path==='founders') return {offer:'Consulting inquiry',offerdesc:'Bring the work exactly as it is. We will identify what should lead, what supports it, and the clearest next step.',cta:'Start a consulting inquiry',url:start+query};
  if(path==='institutions') return {offer:'Consulting inquiry',offerdesc:diagnosis==='Receipt Gap'?'Connect your claims with the evidence and materials your decision audience needs.':'Clarify the message, align the audience, and produce usable materials with a clear handoff.',cta:'Start a consulting inquiry',url:start+query};
  return {offer:'A scoped conversation',offerdesc:'Share the work, the audience, and what needs to hold. Portfolio Haus will help identify a useful starting point.',cta:'Start an inquiry',url:start+query};
 };
})();
