sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"
], function (Controller, Filter, FilterOperator) {
  "use strict";

  return Controller.extend("app.purreq.controller.List", {
    onInit: function () {
      var oView = this.getView();
      var oTable = oView.byId("purReqTable");
      var oBinding = oTable.getBinding("items");
      
      if (oBinding) {
        oBinding.attachDataReceived(this.onDataReceived, this);
      }
    },

    onRefresh: function () {
      var oTable = this.getView().byId("purReqTable");
      if (oTable) {
        var oBinding = oTable.getBinding("items");
        if (oBinding) {
          oBinding.refresh();
        }
      }
    },

    onDataReceived: function (oEvent) {
      var oTable = this.getView().byId("purReqTable");
      if (oTable && oEvent.getParameter("data")) {
        sap.m.MessageToast.show("Data loaded successfully");
      }
    }
  });
});
