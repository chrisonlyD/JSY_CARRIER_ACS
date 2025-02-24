import request from '@/utils/request'

// 查询收发存汇总报表
export function listDay(query) {
    return request({
        url: '/system/day/list',
        method: 'get',
        params: query
    })
}

// 查询明细报表列表
export function listCollectDay(query) {
    return request({
        url: '/system/day/list1',
        method: 'get',
        params: query
    })
}

// 查询汇总报表列表
export function getparentName(query) {
    return request({
        url: '/system/day/getList',
        method: 'get',
        params: query
    })
}

// 查询汇总报表列表
export function getday(query) {
    return request({
        url: '/system/day/getSum',
        method: 'get',
        params: query
    })
}


export function getOperationHistoryList(query) {
    return request({
        url: '/system/day/getOperationHistoryList',
        method: 'get',
        params: query
    })
}


/**
 * 收发存汇总报表 - 查询
 * @param query
 * @returns {*}
 */
export function listSummayDay(query) {
  return request({
    url: '/system/day/sfcTjList',
    method: 'get',
    params: query
  })
}

/**
 * 收发存明细报表 - 查询
 * @param query
 * @returns {*}
 */
export function listSummayDayDetail(query) {
  return request({
    url: '/system/day/sfcDetailList',
    method: 'get',
    params: query
  })
}

/**
 * 收发存当日数据统计
 * tb_summary_day_curr
 * @param query
 * @returns {*}
 */
export function sfcTjSummaryDayCurr(query) {
  return request({
    url: '/system/day/sfcTjSummaryDayCurr',
    method: 'get',
    params: query
  })
}

