namespace my.db;

entity PurReqItem {
  key purNumber : String(20);   // Purchase Requisition
  key purItem   : String(10);   // Purchase Requisition Item
  material      : String(40);
  plant         : String(10);
  quantity      : Decimal(13,3);
  unit          : String(10);
  shortText     : String(255);
};
