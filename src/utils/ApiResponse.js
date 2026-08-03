/**
 * Standardised JSON response helpers.
 * Every controller should use these to keep the response envelope consistent.
 */
class ApiResponse {
  static success(res, data = null, message = 'Success', statusCode = 200) {
    const body = { success: true, message };
    if (data !== null) body.data = data;
    return res.status(statusCode).json(body);
  }

  static created(res, data = null, message = 'Created successfully') {
    return ApiResponse.success(res, data, message, 201);
  }

  static paginated(res, items, pagination, message = 'Fetched successfully') {
    return res.status(200).json({
      success: true,
      message,
      data: { items, pagination },
    });
  }

  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;
