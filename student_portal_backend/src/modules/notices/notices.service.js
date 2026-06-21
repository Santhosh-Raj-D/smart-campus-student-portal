const noticesRepository = require('./notices.repository');

class NoticesService {
  async createNotice(data, userId) {
    const noticeId = await noticesRepository.create({
      title: data.title,
      content: data.content,
      audience: data.audience,
      created_by: userId
    });
    return noticesRepository.findById(noticeId);
  }

  async getNoticesForUser(role) {
    return noticesRepository.findAllByAudience(role);
  }
}

module.exports = new NoticesService();
