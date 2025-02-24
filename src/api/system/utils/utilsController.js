import request from '@/utils/request'

// 删除
export function delXXXXX(data) {
  return request({
    url: '/system/tb/XXXXX/deleteByIds',
    method: 'delete',
    data: {ids: data}
  })
}

// 查询详细
export function getXXXXX(id) {
  return request({
    url: '/system/tb/XXXXX/' + id,
    method: 'get'
  })
}

/**
 * 验证冲突
 * @param data
 * @returns {*}
 */
 export function verifyClash(data) {
  return request({
    url: '/system/utils/verifyClash',
    method: 'post',
    data: data
  })
}

/**
 * 释放单据冲突
 * @param data
 * @returns {*}
 */
export function releaseClash(data) {
  return request({
    url: '/system/utils/releaseClash',
    method: 'post',
    data: data
  })
}

