import request from '@/utils/request'

// 查询生成表数据
export function getStatistics() {
    return request({
      url: '/system/statistics/list',
      method: 'get',
    })
  }
