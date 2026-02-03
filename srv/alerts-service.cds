// using { smartsoft.alerts as db } from '../db/schema';

// service AlertsService {

//   entity Alerts  as projection on db.Alerts;
//   entity PRItems as projection on db.PRItems;

//   type PRItem {
//     PurchaseRequisition      : String;
//     PurchaseRequisitionItem  : String;
//     Material                 : String;
//     Plant                    : String;
//     Quantity                 : Decimal(13,3);
//     Unit                     : String;
//     ShortText                : String;
//   }

//   function GetPRItems(PRNumber: String) returns array of PRItem;
// }


using { smartsoft.alerts as db } from '../db/schema';

service AlertsService {
  entity Alerts  as projection on db.Alerts;
  entity PRItems as projection on db.PRItems;

  type PRItem {
    PurchaseRequisition      : String;
    PurchaseRequisitionItem  : String;
    Material                 : String;
    Plant                    : String;
    Quantity                 : Decimal(13,3);
    Unit                     : String;
    ShortText                : String;
  }

  function GetPRItems(PRNumber: String) returns array of PRItem;
}
