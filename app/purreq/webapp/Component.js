sap.ui.define([
  "sap/ui/core/UIComponent",
  "sap/ui/Device",
  "app/purreq/model/models"
], function (UIComponent, Device, models) {
  "use strict";

  return UIComponent.extend("app.purreq.Component", {
    metadata: {
      manifest: "json"
    },

    init: function () {
      UIComponent.prototype.init.apply(this, arguments);
      this.setModel(models.createDeviceModel(), "device");
      this.getRouter().initialize();
    }
  });
});
