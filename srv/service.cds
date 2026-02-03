using { my.db as pi2cpi } from '../db/schema';

service CatalogService {
  entity PurReqItems as projection on pi2cpi.PurReqItem;
}
