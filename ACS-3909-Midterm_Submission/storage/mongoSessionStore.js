const session = require("express-session");
const SessionModel = require("../models/Session");

class MongooseSessionStore extends session.Store {
  async get(sid, callback) {
    try {
      const doc = await SessionModel.findById(sid).lean();
      if (!doc) return callback(null, null);
      if (doc.expires && new Date(doc.expires) <= new Date()) {
        await this.destroy(sid, () => {});
        return callback(null, null);
      }
      return callback(null, JSON.parse(doc.session));
    } catch (err) {
      return callback(err);
    }
  }

  async set(sid, sess, callback) {
    try {
      const maxAge = sess.cookie && sess.cookie.maxAge ? sess.cookie.maxAge : 86400000;
      const expires = sess.cookie && sess.cookie.expires
        ? new Date(sess.cookie.expires)
        : new Date(Date.now() + maxAge);

      await SessionModel.findByIdAndUpdate(
        sid,
        {
          _id: sid,
          session: JSON.stringify(sess),
          expires
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
      return callback(null);
    } catch (err) {
      return callback(err);
    }
  }

  async destroy(sid, callback) {
    try {
      await SessionModel.findByIdAndDelete(sid);
      return callback ? callback(null) : undefined;
    } catch (err) {
      return callback ? callback(err) : undefined;
    }
  }

  async touch(sid, sess, callback) {
    try {
      const maxAge = sess.cookie && sess.cookie.maxAge ? sess.cookie.maxAge : 86400000;
      const expires = sess.cookie && sess.cookie.expires
        ? new Date(sess.cookie.expires)
        : new Date(Date.now() + maxAge);
      await SessionModel.findByIdAndUpdate(sid, { expires });
      return callback ? callback(null) : undefined;
    } catch (err) {
      return callback ? callback(err) : undefined;
    }
  }
}

module.exports = MongooseSessionStore;