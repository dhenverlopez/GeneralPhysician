const store = require('../services/store');

function sendError(res, error) {
  if (error.statusCode === 404) {
    return res.notFound({ error: error.message });
  }

  return res.serverError({ error: error.message || 'Unexpected server error' });
}

function requireBody(req) {
  return req.body && Object.keys(req.body).length > 0 ? req.body : {};
}

module.exports = {
  health(req, res) {
    return res.json({
      status: 'ok',
      service: 'OKIEDOC+ Doctor Dashboard API',
      timestamp: new Date().toISOString(),
    });
  },

  login(req, res) {
    const { identifier, password } = requireBody(req);

    if (!identifier || !password) {
      return res.badRequest({ error: 'Identifier and password are required.' });
    }

    return res.json({
      token: 'demo-doctor-dashboard-token',
      ...store.getBootstrap(),
    });
  },

  bootstrap(req, res) {
    return res.json(store.getBootstrap());
  },

  summary(req, res) {
    return res.json(store.getSummary());
  },

  getDoctor(req, res) {
    return res.json(store.getDoctor());
  },

  updateDoctor(req, res) {
    return res.json(store.updateDoctor(requireBody(req)));
  },

  listPatients(req, res) {
    return res.json(store.listPatients(req.query.status));
  },

  getPatient(req, res) {
    try {
      return res.json(store.getPatient(req.params.id));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updatePatient(req, res) {
    try {
      return res.json(store.updatePatient(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updatePatientStatus(req, res) {
    try {
      return res.json(store.updatePatientStatus(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updateSoap(req, res) {
    try {
      return res.json(store.updateSoap(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  addPrescription(req, res) {
    try {
      return res.status(201).json(store.addPrescription(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updatePrescription(req, res) {
    try {
      return res.json(
        store.updatePrescription(req.params.id, req.params.prescriptionId, requireBody(req))
      );
    } catch (error) {
      return sendError(res, error);
    }
  },

  deletePrescription(req, res) {
    try {
      return res.json(store.deletePrescription(req.params.id, req.params.prescriptionId));
    } catch (error) {
      return sendError(res, error);
    }
  },

  addLabRequest(req, res) {
    try {
      return res.status(201).json(store.addLabRequest(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  deleteLabRequest(req, res) {
    try {
      return res.json(store.deleteLabRequest(req.params.id, req.params.labRequestId));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updateCertificate(req, res) {
    try {
      return res.json(store.updateCertificate(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  addMessage(req, res) {
    try {
      return res.status(201).json(store.addMessage(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  addReferral(req, res) {
    try {
      return res.status(201).json(store.addReferral(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  listBilling(req, res) {
    return res.json(store.listBilling(req.query.status));
  },

  updateBilling(req, res) {
    try {
      return res.json(store.updateBilling(req.params.id, requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },

  billingAction(req, res) {
    try {
      const { action } = requireBody(req);
      const item = store.updateBilling(req.params.id, {
        lastAction: action || 'Action requested',
        lastActionAt: new Date().toISOString(),
      });

      return res.json({ ok: true, item });
    } catch (error) {
      return sendError(res, error);
    }
  },
};
