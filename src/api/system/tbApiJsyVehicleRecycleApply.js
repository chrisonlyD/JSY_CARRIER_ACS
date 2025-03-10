import request from "@/utils/request";

/**
 * 获取载具回收申请单列表
 * @param {Object} params - 查询参数
 * @returns {Promise} - 请求结果
 */
export function listRecycleApplies(params) {
  return request({
    url: "/system/jsy/vehicleRecycleApply/list",
    method: "get",
    params,
  });
}

/**
 * 获取单个载具回收申请单详情
 * @param {number} id - 记录ID
 * @returns {Promise} - 请求结果
 */
export function getRecycleApply(id) {
  return request({
    url: '/system/jsy/vehicleRecycleApply/' + id,
    method: "get",
  });
}

export function getRecycleApplyDetails(params) {
  return request({
    url: "/system/jsy/vehicleRecycleApplyDetail/list",
    method: "get",
    params
  });
}
