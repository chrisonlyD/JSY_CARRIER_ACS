import request from '@/utils/request'

// 查询品质检验合格品托盘
export function selectOkNumByInspectionCode(query) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/selectOkNumByInspectionCode',
        method: 'get',
        params: query
    })
}

// 通过载具NO修改库位（合格）
export function updateVehicleLocationByVehicleCode(data) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/updateVehicleLocationByVehicleCode',
        method: 'post',
        data: data
    })
}

// 根据到货单号查询对应的绑定到到货区的托盘合格
export function selectListByInspectionCode(query) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/selectListByInspectionCode',
        method: 'get',
        params: query
    })
}

// 根据到货单号查询对应的绑定到到货区的托盘不合格
export function selectListByInspectionCodeNgNum(query) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/selectListByInspectionCodeNgNum',
        method: 'get',
        params: query
    })
}

// 查询品质检验不合格品托盘
export function selectNgNumByInspectionCode(query) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/selectNgNumByInspectionCode',
        method: 'get',
        params: query
    })
}

// 通过载具NO修改库位（不合格）
export function updateVehicleLocationByVehicleCodeNgNum(data) {
    return request({
        url: '/system/logistics/warehousing/qualifiedProduct/updateVehicleLocationByVehicleCodeNgNum',
        method: 'post',
        data: data
    })
}