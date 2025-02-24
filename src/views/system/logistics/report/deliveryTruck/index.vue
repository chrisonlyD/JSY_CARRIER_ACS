<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
        
        <el-form-item label="出入类型" prop="transportType">
          <el-select v-model="queryParams.transportType" placeholder="请选择" clearable filterable style="width: 150px">
            <el-option key="1" label="入库" value="1" />
            <el-option key="2" label="出库" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="运输单号" prop="transportCode">
          <el-input v-model="queryParams.transportCode" placeholder="请输入运输单号" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="送货单号" prop="deliveryCode">
          <el-input v-model="queryParams.deliveryCode" placeholder="请输入送货单号" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="车牌号码" prop="licenseCode">
          <el-input v-model="queryParams.licenseCode" placeholder="请输入车牌号码" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="司机姓名" prop="driverName">
          <el-input v-model="queryParams.driverName" placeholder="请输入司机姓名" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <br/>
        <el-form-item label="始发地" prop="addressFrom">
          <el-input v-model="queryParams.addressFrom" placeholder="请输入始发地" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="目的地" prop="addressTo">
          <el-input v-model="queryParams.addressTo" placeholder="请输入目的地" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="运输公司" prop="transportCompany">
          <el-input v-model="queryParams.transportCompany" placeholder="请输入运输公司" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="运输路径" prop="transportPath">
          <el-input v-model="queryParams.transportPath" placeholder="请输入运输路径" clearable style="width: 150px"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <br/>
        <el-form-item label="运输时间">
          <el-date-picker v-model="dateRange" style="width: 210px" value-format="yyyy-MM-dd" type="daterange"
            range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
          <el-button type="primary" icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="orderList" >
        <el-table-column label="序号" align="center" type="index"  min-width="60px"/>
        <el-table-column label="出库/入库" align="center" prop="transportType" min-width = "80px">
          <template v-slot="scope">
            <el-tag v-if="scope.row.transportType == '1'" type="success">入库</el-tag>
            <el-tag v-if="scope.row.transportType == '2'" type="warning">出库</el-tag>
            <el-tag v-if="scope.row.transportType != '1' && scope.row.transportType != '2'" type="info" >未知</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="运输单号" align="center" prop="transportCode" min-width = "150px">
        </el-table-column>
        <el-table-column label="送货单号" align="left" prop="deliveryCode" min-width = "400px">
        </el-table-column>
        <el-table-column label="运输公司" align="left" prop="transportCompany" min-width = "250px">
        </el-table-column>
        <el-table-column label="运输路径" align="left" prop="transportPath" min-width = "200px">
        </el-table-column>
        <el-table-column label="始发地" align="left" prop="addressFrom" min-width = "250px">
        </el-table-column>
        <el-table-column label="目的地" align="left" prop="addressTo" min-width = "250px">
        </el-table-column>
        <el-table-column label="司机姓名" align="left" prop="driverName" min-width = "100px">
        </el-table-column>
        <el-table-column label="车牌号码" align="left" prop="licenseCode"  min-width="100px">
        </el-table-column>
        <el-table-column label="车辆尺寸" align="left" prop="truckSize" min-width = "80px">
        </el-table-column>
        <el-table-column label="备注" align="left" prop="remark" min-width = "150px">
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" min-width = "150px">
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
        @pagination="getList" />

    </div>
  </template>

  <script>
  import { listDeliveryTruck } from "@/api/system/logistics/report/deliveryTruck";
  export default {
    name: "DeliveryDetailReport",
    dicts: ['tb_warehousing_type'],
    data() {
      return {
        aaflag:true,
        addFlagIsShow1: true,
        //新增页面添加物料模板
        totalGroupTemplate: 0,
              // 采购申请单表格
              groupTemplateList: [],
              //是否显示新增页面物料模板弹出层
              openGroupTemplate: false,
                    //新增页面物料模板弹出层标题
        titleGroupTemplate: "",
        pagelist:[],
        materialButten: false,
        loadingTable4: true,
        billStatus: null,
        currentDataId: null,
        addFlag: false,
        showFlag: false,
        dateRange: [],
        // 遮罩层
        loading: true,
        //新增页面添加物料弹出框遮罩层
        loadingTable: true,
        loadingDetail: true,
        materialList: [],
        // 选中数组
        ids: [],
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        // 非多个禁用
        multiple1: true,
        // 非多个禁用
        multiple2: true,
        multiple3: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        //新增页面添加物料弹出库总条数
        totalMaterial: 0,
        // 物料需求单对象表格数据
        orderList: [],
        // 是否显示新增页面添加物料弹出层
        openMaterial: false,
        // 新增页面添加物料弹出层标题
        titleMaterial: "",
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询企业NO下拉框
        customerList: [],
        // 查询需求单下拉框
        saleDemandList: [],
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          transportType: null,
          transportCode: null,
          deliveryCode: null,
          licenseCode: null,
          driverName: null,
          addressFrom: null,
          addressTo: null,
          transportCompany: null,
          transportPath: null,
          dateRange: []
        },
        //修改时的回显
        materialPricesList: {
          ids: [],
          customerCode: null,
          orderType: null,
        },
        // 表单参数
        form: {
          arriveTime: null,
          multipleSelection: [],
        },
        // 表单校验
        rules: {
        }
      };
    },
    created() {
      this.getList();
    },
    methods: {
      /** 查询物料需求单对象列表 */
      getList() {
        this.loading = true;
        listDeliveryTruck(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.orderList = response.rows;
          this.total = response.total;
          this.loading = false;

        });
      },


      /** 搜索按钮操作 */
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.dateRange = [];
        this.resetForm("queryForm");
        this.handleQuery();
      },
                            /** 导出按钮操作 */
    handleExport() {
        this.download('/system/outbound/deliveryTruck/export', {
          ...this.queryParams
        }, `车辆运输数据报表_${new Date().getTime()}.xlsx`)
      }



    }
  };
  </script>
