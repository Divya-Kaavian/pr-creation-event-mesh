sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"purchaserequisitioneventapp/test/integration/pages/AlertsList",
	"purchaserequisitioneventapp/test/integration/pages/AlertsObjectPage"
], function (JourneyRunner, AlertsList, AlertsObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('purchaserequisitioneventapp') + '/test/flp.html#app-preview',
        pages: {
			onTheAlertsList: AlertsList,
			onTheAlertsObjectPage: AlertsObjectPage
        },
        async: true
    });

    return runner;
});

