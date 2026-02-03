// // const cds = require('@sap/cds')

// // module.exports = cds.service.impl(async function () {
// //   console.log('AlertsService loaded')

// //   const messaging = await cds.connect.to('messaging')
// //   const S4 = await cds.connect.to('S4')
// //   const { Alerts } = cds.entities('smartsoft.alerts')

// //   async function fetchPRItemsFromS4(pr) {
// //     const url =
// //       `/sap/opu/odata/sap/API_PURCHASEREQ_PROCESS_SRV/` +
// //       `A_PurchaseRequisitionHeader('${encodeURIComponent(pr)}')/to_PurchaseReqnItem?$format=json`

// //     console.log(`[S4] GET ${url}`)
// //     return S4.get(url)
// //   }

// //   function extractRows(s4Res) {
// //     if (Array.isArray(s4Res)) return s4Res
// //     return (
// //       s4Res?.d?.results ||
// //       s4Res?.d?.to_PurchaseReqnItem?.results ||
// //       s4Res?.results ||
// //       s4Res?.value ||
// //       []
// //     )
// //   }

// //   function mapToPRItems(rows, pr) {
// //     return rows.map((r) => ({
// //       PurchaseRequisition: String(r.PurchaseRequisition || pr),
// //       PurchaseRequisitionItem: String(r.PurchaseRequisitionItem || '0'),
// //       Material: String(r.Material || ''),
// //       Plant: String(r.Plant || ''),
// //       Quantity: r.RequestedQuantity != null ? Number(r.RequestedQuantity) : null,
// //       Unit: String(r.BaseUnit || r.Unit || ''),
// //       ShortText: String(r.PurchaseRequisitionItemText || r.ShortText || '')
// //     }))
// //   }

// //   // Function for UI consumption
// //   this.on('GetPRItems', async (req) => {
// //     const pr = String(req.data.PRNumber || '').trim()
// //     if (!pr) req.error(400, 'PRNumber is required')

// //     const s4Res = await fetchPRItemsFromS4(pr)
// //     const rows = extractRows(s4Res)

// //     console.log(`[S4] PR ${pr} items: ${rows.length}`)
// //     return mapToPRItems(rows, pr)
// //   })

// //   // Event Mesh handler: store alert + S4 payload
// //   messaging.on(
// //     'smartsoft/s4op/proc/ce/sap/s4/beh/purchaserequisition/v1/PurchaseRequisition/Created/v1',
// //     async (msg) => {
// //       const pr =
// //         msg.data?.PurchaseRequisition?.PurchaseRequisition ||
// //         msg.data?.PurchaseRequisition

// //       if (!pr) {
// //         console.log('[EventMesh] PurchaseRequisition not found in message payload')
// //         return
// //       }

// //       const prNumber = String(pr).trim()
// //       console.log(`[EventMesh] PR Created received: ${prNumber}`)

// //       const tx = cds.tx(msg)

// //       const existing = await tx.read(Alerts)
// //         .where({ type: 'PR_CREATED', refId: prNumber })
// //         .limit(1)

// //       if (existing?.length) {
// //         console.log(`[DB] Alert already exists for PR ${prNumber}`)
// //         return
// //       }

// //       let s4Payload
// //       try {
// //         const s4Res = await fetchPRItemsFromS4(prNumber)
// //         const rows = extractRows(s4Res)
// //         s4Payload = { items: mapToPRItems(rows, prNumber) }
// //       } catch (e) {
// //         console.log(`[S4] Failed to fetch PR items for ${prNumber}: ${e.message}`)
// //         s4Payload = { error: e.message }
// //       }

// //       await tx.create(Alerts).entries({
// //         type: 'PR_CREATED',
// //         refId: prNumber,
// //         title: `New Purchase Requisition created: ${prNumber}`,
// //         createdAt: new Date(),
// //         status: 'NEW',
// //         payload: JSON.stringify({
// //           event: msg.data,
// //           s4: s4Payload
// //         })
// //       })

// //       console.log(`Alert stored for PR ${prNumber}`)
// //     }
// //   )
// // })


const cds = require('@sap/cds')

let lastPRNumber = null // in-memory (resets when server restarts)

module.exports = cds.service.impl(async function () {
  console.log('AlertsService loaded')

  const messaging = await cds.connect.to('messaging')
  const S4 = await cds.connect.to('S4')
  const { Alerts } = cds.entities('smartsoft.alerts')

  // -----------------------------
  // Fetch PR Items from S/4
  // -----------------------------
  async function fetchPRItemsFromS4(pr) {
    const prNumber = String(pr || '').trim()
    if (!prNumber) throw new Error('PRNumber is required')

    const url =
      `/sap/opu/odata/sap/API_PURCHASEREQ_PROCESS_SRV/` +
      `A_PurchaseRequisitionHeader('${encodeURIComponent(prNumber)}')/to_PurchaseReqnItem?$format=json`

    console.log(`[S4] GET ${url}`)
    return S4.get(url)
  }

  // -----------------------------
  // Extract rows from S/4 response
  // -----------------------------
  function extractRows(s4Res) {
    if (Array.isArray(s4Res)) return s4Res

    return (
      s4Res?.d?.results ||
      s4Res?.d?.to_PurchaseReqnItem?.results ||
      s4Res?.results ||
      s4Res?.value ||
      []
    )
  }

  // -----------------------------
  // Map S/4 rows to PR Items
  // -----------------------------
  function mapToPRItems(rows, pr) {
    return rows.map((r) => ({
      PurchaseRequisition: String(r.PurchaseRequisition || pr),
      PurchaseRequisitionItem: String(r.PurchaseRequisitionItem || '0'),
      Material: String(r.Material || ''),
      Plant: String(r.Plant || ''),
      Quantity:
        r.RequestedQuantity != null ? Number(r.RequestedQuantity) : null,
      Unit: String(r.BaseUnit || r.Unit || ''),
      ShortText: String(
        r.PurchaseRequisitionItemText || r.ShortText || ''
      )
    }))
  }

  // -----------------------------
  // Action: GetPRItems (UI)
  // -----------------------------
  this.on('GetPRItems', async (req) => {
    // Use PRNumber from request or fallback to last Event Mesh PR
    const pr = String(req.data.PRNumber || lastPRNumber || '').trim()

    if (!pr) {
      req.error(
        400,
        'PRNumber is required (no PRNumber passed and no Event Mesh PR received yet)'
      )
      return
    }

    console.log(`[GetPRItems] Using PRNumber: ${pr}`)

    const s4Res = await fetchPRItemsFromS4(pr)
    const rows = extractRows(s4Res)

    console.log(`[S4] PR ${pr} items: ${rows.length}`)
    if (rows.length) console.log('[S4] Sample row:', rows[0])

    return mapToPRItems(rows, pr)
  })

  // -----------------------------
  // Event Mesh: PR Created
  // -----------------------------
  messaging.on(
    'smartsoft/s4op/proc/ce/sap/s4/beh/purchaserequisition/v1/PurchaseRequisition/Created/v1',
    async (msg) => {
      const pr =
        msg.data?.PurchaseRequisition?.PurchaseRequisition ||
        msg.data?.PurchaseRequisition

      if (!pr) {
        console.log(
          '[EventMesh] PurchaseRequisition not found in message payload'
        )
        return
      }

      const prNumber = String(pr).trim()
      lastPRNumber = prNumber // save latest PR for UI default

      console.log(`[EventMesh] PR Created received: ${prNumber}`)

      const tx = cds.tx(msg)
      console.log(tx,'text');
      
      const existing = await tx
        .read(Alerts)
        .where({ type: 'PR_CREATED', refId: prNumber })
        .limit(1)
      
      console.log(existing,'Existing data');
      
      if (existing?.length) {
        console.log(`[DB] Alert already exists for PR ${prNumber}`)
        return
      }

      let s4Payload
      try {
        const s4Res = await fetchPRItemsFromS4(prNumber)
        const rows = extractRows(s4Res)
        s4Payload = { items: mapToPRItems(rows, prNumber) }
      } catch (e) {
        console.log(
          `[S4] Failed to fetch PR items for ${prNumber}: ${e.message}`
        )
        s4Payload = { error: e.message }
      }

      const data = await tx.create(Alerts).entries({
        type: 'PR_CREATED',
        refId: prNumber,
        title: `New Purchase Requisition created: ${prNumber}`,
        createdAt: new Date(),
        status: 'NEW',
        payload: JSON.stringify({
          event: msg.data,
          s4: s4Payload
        })
      })
      console.log(data,'Result');
      
      console.log(`Alert stored for PR ${prNumber}`)
    }
  )
})