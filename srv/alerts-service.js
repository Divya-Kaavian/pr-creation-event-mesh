const cds = require('@sap/cds')

module.exports = async function () {
  const messaging = await cds.connect.to('messaging')
  const { Alerts } = cds.entities('smartsoft.alerts')

  messaging.on(
    'smartsoft/s4op/proc/ce/sap/s4/beh/purchaserequisition/v1/PurchaseRequisition/Created/v1',
    async (msg) => {
      console.log('✅ PR Created event received')

      const pr = msg.data?.PurchaseRequisition
      if (!pr) return

      const tx = cds.tx(msg)
      const exists = await tx.read(Alerts).where({ type: 'PR_CREATED', refId: pr }).limit(1)
      if (exists?.length) return

      await tx.create(Alerts).entries({
        type: 'PR_CREATED',
        refId: pr,
        title: `New Purchase Requisition created: ${pr}`,
        createdAt: new Date(),
        status: 'NEW',
        payload: JSON.stringify(msg)
      })

      console.log(`Alert stored for PR ${pr}`)
    }
  )
}