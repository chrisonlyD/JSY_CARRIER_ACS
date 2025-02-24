<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
        <el-form-item label="质检单NO" prop="inspectionCode" label-width="80px" >
          <el-input
            style="width: 240px"
            v-model="queryParams.inspectionCode"
            placeholder="请输入质检单NO"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="arrivalList" >
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="质检单NO" align="center" prop="inspectionCode" >
        </el-table-column>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" >
          <template slot-scope="scope">
            <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
              style="font-style:italic;text-decoration:underline;">{{ scope.row.materialCode }}</a>
          </template>
          </el-table-column>
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" />
            <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" />
                <el-table-column label="质检总数" align="center" key="inspectionNum" prop="inspectionNum"  :show-overflow-tooltip="true"  >
          </el-table-column>
          <el-table-column label="合格数量" align="center" key="okNum" prop="okNum"  :show-overflow-tooltip="true"  >
          </el-table-column>
        <el-table-column label="创建人" align="center" prop="inspectUserId" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />

      <!-- 托盘绑定唯一码 -->
      <el-dialog center :title="title" :visible.sync="open" width="70%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
        <el-form :model="queryParams1" size="small" :inline="true" v-show="showSearch">
          <el-form-item>
            <el-button type="primary" @click="submitFormVehicle" size="mini" icon="el-icon-circle-check"
              :disabled="multiple1">确 定 </el-button>
          </el-form-item>
          <el-form-item label="质检单号:" prop="arrivalCode" >
            <span>{{queryParams1.inspectionCode}}</span>
          </el-form-item>
          <el-form-item label="载具:" prop="vehicleCode">
            <el-input v-model="queryParams1.vehicleCode" placeholder="请输入" clearable style="width: 120px"
              @keyup.enter.native="handleQueryVehicle" />
          </el-form-item>
          <el-form-item label="所属企业:" prop="customerCode">
            <el-input v-model="queryParams1.customerCode" placeholder="请输入" clearable style="width: 120px"
              @keyup.enter.native="handleQueryVehicle" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
            <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
          </el-form-item>
          <el-form-item label="实收数量:" prop="num">
            <el-input v-model="form.num" disabled style="width: 55px"/>
          </el-form-item>
          <el-form-item label="已绑数量:" prop="okNumCount">
            <el-input v-model="form.okNumCount" disabled style="width: 55px"/>
          </el-form-item>
          <el-form-item label="未绑数量:" prop="notBoundNum">
            <el-input v-model="form.notBoundNum" disabled style="width: 55px"/>
          </el-form-item>
       </el-form>
      <el-table  :data="form.vehicleList"  v-loading="loading1"   height="500" @selection-change="handVehicle"  :row-key="getrowkeys" ref="table">
        <el-table-column type="selection"  align="center" :reserve-selection="true"/>
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="载具NO" align="center" prop="vehicleCode" >
        </el-table-column>
        <el-table-column label="物料NO" align="center" prop="materialCode" />
        <el-table-column label="物料名称" align="center" prop="materialName" />
        <el-table-column label="所属企业NO" align="center" prop="customerCode" />


      </el-table>

      <pagination
        v-show="total1>0"
        :total="total1"
        :page.sync="queryParams1.pageNum"
        :limit.sync="queryParams1.pageSize"
        @pagination="getList1"
      />
    </el-dialog>
    </div>
  </template>

  <script>
  import { listVehicleArrival, listHistoryVehicleMaterialCode ,arrivalPalletBinding} from "@/api/system/logistics/warehousing/arrival";
  import { selectOkNumByInspectionCode, updateVehicleLocationByVehicleCode,selectListByInspectionCode} from "@/api/system/logistics/warehousing/qualifiedProduct";
  import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";
  export default {
    name: "QualifiedProduct",
    dicts: ['tb_warehousing_type'],
    data() {
      return {
        redisClashKey: 'logistics_warehouseing_qualifiedProduct',//用于验证单据被多个用户并发操作
        currBusiBillCode: '',//当前选择的业务单据号
        releaseBusiBillCode: '',//要释放的业务单据号
        clashedBusiBillCode: '',//检查到已冲突的单据号

        inspectionNum:null,
        okNum: null,
        abc: null,
        //表格刷新key
        tableKey: 0,
        // 遮罩层
        loading: true,
        loading1: true,
        // 选中数组
        ids: [],
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        multiple1: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        total1: 0,
        // 到货单管理表格数据
        arrivalList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 日期范围
        dateRange: [],
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          inspectionCode: null,
          sourceType: null,
          customerCode: null,
          arrivalTime: null,
          // 开始与结束日期的值
          dateRange: [],
        },
         // 查询参数
         queryParams1: {
          pageNum: 1,
          pageSize: 10,
          materialName: null,
          vehicleCode: null,
          customerCode:null,
          materialCode:null,
          inspectionCode: null
        },
        // 表单参数
        form: {
          // 新增弹框下面表格的数据
          saleList: [],
          notBoundNum: null,
        },
        // 表单校验
        rules: {

        }
      };
    },
    created() {
      this.getList();
    },
    destroyed() {
      this.releaseClash();
    },
    methods: {
      getrowkeys(row) {
          return row.id
      },

      /** 查询到货单管理列表 */
      getList() {
        this.loading = true;
        selectOkNumByInspectionCode(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.arrivalList = response.rows;
          this.total = response.total;
          this.loading = false;
        });
      },
      // 取消按钮
      cancel() {
        this.open = false;
        this.reset();
        this.releaseClash();
        this.queryParams1.pageNum = 1;
        this.queryParams1.customerCode=null;
        this.queryParams1.vehicleCode=null;
        this.queryParams1.materialName=null;
      },
      // 表单重置
      reset() {
        this.form = {
          id: null,
          inspectionCode: null,
          sourceType: null,
          refTableName: null,
          refTableCode: null,
          customerCode: null,
          arrivalTime: null,
          defaultStorageLocation: null,
          billDesc: null,
          status: "0",
          inspectUserId: null,
          createTime: null,
          updateBy: null,
          updateTime: null,
          remark: null,
          delFlag: null,
          versionFlag: null,
          companyId: null,
          multipleSelection:[],
          vehicleList:[],
          num:null,
          notBoundNum: null,
          okNumCount: null,
          materialCode:null,
          ngNumCount: null,
        };
        this.resetForm("form");
      },
      /** 搜索按钮操作 */
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.resetForm("queryForm");
        this.dateRange = [];
        this.handleQuery();
      },

      /** 修改按钮操作 */
      async handleUpdate(row) {
        //释放上一个单据
        this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(row.inspectionCode);
        //
        if(!verifyFlag){
          //清空表格数据
          this.form.saleList = []
          //禁止选择
          this.currBusiBillCode = null;
          return ;
        }

        this.inspectionNum=row.okNum;
        this.queryParams1.materialCode=row.materialCode;
        this.reset();
        if(row.okNumCount == null){
          this.form.okNumCount = 0
        }else{
          this.form.okNumCount = row.okNumCount
        }
        this.form.abc = row.okNum - row.okNumCount
        this.form.notBoundNum = row.okNum - row.okNumCount
        this.form.num=row.okNum;

        this.form.inspectionCode=row.inspectionCode;
        this.form.materialCode=row.materialCode;
        this.open = true;
        this.title = "托盘详情";
        this.getList1();
        this.$nextTick(()=>{
          this.$refs.table.clearSelection(); //清除之前的选中状态
        })
      },
       /** 查询载具主数据列表 */
      getList1() {
        this.loading1 = true;
        // listVehicleArrivalMaterialCode(this.queryParams1).then(response => {
        //   this.form.vehicleList=response.rows;
        //   this.total1 = response.total;
        //   this.loading1 = false;
        // });
        // this.loading1 = true;
        this.queryParams1.inspectionCode = this.form.inspectionCode
        selectListByInspectionCode(this.queryParams1).then(response => {
        this.form.vehicleList=response.rows;
        this.total1 = response.total;
        this.loading1 = false;
      });
      },

      //查询获取载具
      handleQueryVehicle() {
        this.queryParams1.pageNum = 1;
        this.getList1();
        this.$nextTick(()=>{
          this.$refs.table.clearSelection(); //清除之前的选中状态
        })
      },
      /** 重置新增表格按钮操作 */
      resetQueryVehicle() {
        this.queryParams1.customerCode=null;
        this.queryParams1.vehicleCode=null;
        this.queryParams1.materialName=null;
        this.handleQueryVehicle();
      },
      //新增页面添加物料按钮表格数据多选框状态改变
      handVehicle(selection) {
        this.form.multipleSelection = selection;
        this.multiple1 = !selection.length
        let a = Number(this.form.abc)-Number(selection.length)
        this.form.notBoundNum =a;
      },

      /** 点击确定按钮 */
      submitFormVehicle() {
        this.$modal.confirm('是否确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })
          .then(() => {
            updateVehicleLocationByVehicleCode(this.form).then(response => {
              this.$modal.msgSuccess("绑定成功");
                    this.cancel();
                    this.getList();
            });
        })
      },








      /**
       * 释放冲突单据号
       * @param releaseBusiBillCode 要释放的单据号
       */
      releaseClash(releaseBusiBillCode) {
        //验证单据冲突
        let releaseCode = releaseBusiBillCode==null?this.currBusiBillCode:releaseBusiBillCode;
        if(releaseCode===null || releaseCode==='' || releaseCode===undefined || this.clashedBusiBillCode === releaseCode){
          return ;
        }
        let verifyClashParams = {
          redisClashKey: this.redisClashKey,
          busiBillCode: releaseCode
        }
        releaseClash(verifyClashParams).then(response => {
        })
      },
      /**
       * 验证冲突单据号
       * @param busiBillCode  要验证的单据号
       * @returns {Promise<boolean>}
       */
      async verifyClashMth(busiBillCode){
        let verifyFlag = false
        if(busiBillCode===null || busiBillCode==='' || busiBillCode===undefined){
          return verifyFlag;
        }
        //验证单据冲突
        this.currBusiBillCode = busiBillCode
        let verifyClashParams = {
          redisClashKey: this.redisClashKey,
          busiBillCode : busiBillCode
        }
        await verifyClash(verifyClashParams).then(response => {
          verifyFlag = true
          this.clashedBusiBillCode = '';
        }).catch(error => {
          verifyFlag = false
          this.clashedBusiBillCode = busiBillCode;
        });
        return verifyFlag
      }
    }
  };
  </script>
