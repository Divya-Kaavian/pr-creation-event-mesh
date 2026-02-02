const cds = require('@sap/cds')

module.exports = async function () {
  console.log('AlertsService handlers loaded....')

  const messaging = await cds.connect.to('messaging')
  const { Alerts } = cds.entities('smartsoft.alerts')

  messaging.on('sap.s4.beh.purchaseorder.v1.PurchaseOrder.Created.v1', async (msg) => {
    const po = msg.data?.PurchaseOrder
    if (!po) return

    const exists = await SELECT.one.from(Alerts).where({ type: 'PO_CREATED', refId: po })
    if (exists) return

    await INSERT.into(Alerts).entries({
      type: 'PO_CREATED',
      refId: po,
      title: `New Purchase Order created: ${po}`,
      createdAt: new Date(),
      status: 'NEW',
      payload: JSON.stringify(msg)
    })

    console.log(`Alert stored for PO ${po}`)
  })
}
