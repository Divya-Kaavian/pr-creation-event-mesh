using { cuid, managed } from '@sap/cds/common';

namespace smartsoft.alerts;

entity Alerts : cuid, managed {
  type      : String(30);
  refId     : String(20);        // PR number
  title     : String(200);
  status    : String(10);        // NEW / READ
  payload   : LargeString;
}

entity PRItems : cuid, managed {
  prNumber  : String(20);        // PurchaseRequisition
  prItem    : String(10);        // PurchaseRequisitionItem
  material  : String(40);
  plant     : String(10);
  quantity  : Decimal(13,3);
  unit      : String(10);
  shortText : String(255);
}
