<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="订单状态" prop="orderStatus">
        <el-select  style="width: 100px"
                    v-model="queryParams.orderStatus"
                    placeholder="请选择"
                    clearable
        >
          <el-option
            key="dsh"
            label="待审核"
            value="dsh"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="成品/样品" prop="ypOrCp" >
        <el-select style="width: 100px"
          v-model="queryParams.ypOrCp"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_yporcp"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购类型" prop="purchaseType" >
        <el-select style="width: 100px"
          v-model="queryParams.purchaseType"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购订单号" prop="purchaseOrderCode" label-width="80px">
        <el-input style="width: 150px;"
          v-model="queryParams.purchaseOrderCode"
          placeholder="请输入"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 210px"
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

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-check"
          size="mini"
          @click="batchPass"
          v-hasPermi="['purchase:order:tg']"
        >批量通过</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-close"
          size="mini"
          @click="batchRejection"
          v-hasPermi="['purchase:order:bh']"
        >批量驳回</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-finished"
          size="mini"
          @click="batchCompletion"
          v-hasPermi="['purchase:order:wc']"
        >采购完成</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" />
<!--      <el-table-column label="采购申请单号" align="center" prop="purchaseApplyCode" width="200">-->
<!--      </el-table-column>-->
      <el-table-column label="采购订单NO" align="center" prop="purchaseOrderCode" width="200">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.purchaseOrderCode }}</a>
        </template>
      </el-table-column>

      <el-table-column label="供应商" align="center" prop="tbCustomer.customerName" />

      <el-table-column label="样品/成品" align="center" prop="ypOrCp" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_yporcp" :value="scope.row.ypOrCp"/>
        </template>
      </el-table-column>

      <el-table-column label="采购类型" align="center" prop="purchaseType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_type" :value="scope.row.purchaseType"/>
        </template>
      </el-table-column>
<!--      <el-table-column label="申请部门" align="center" prop="orderDept" />-->
      <el-table-column label="申请部门" align="center" prop="deptName" />
<!--      <el-table-column label="供应商NO" align="center" prop="tbCustomer.customerCode" width="140px"/>-->
<!--      <el-table-column label="供应商名称" align="center" prop="tbCustomer.customerName" />-->
      <el-table-column label="到货时间" align="center" prop="arriveTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单状态" align="center" prop="orderStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_status" :value="scope.row.orderStatus"/>
        </template>
      </el-table-column>
<!--      <el-table-column label="描述" align="center" prop="billDesc" />-->
<!--      <el-table-column label="状态" align="center" prop="status" />-->

      <el-table-column label="创建人" align="center" prop="createBy" />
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

    <!-------------------------------------------- 添加或修改采购订单对话框----------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>

      <el-row>
        <el-col :span="24">
          <el-button type="primary"   size="mini" icon="el-icon-check"  v-hasPermi="['purchase:order:tg']"  @click="batchPass1"  >通过</el-button>
          <el-button type="primary"   size="mini" icon="el-icon-close"  v-hasPermi="['purchase:order:bh']"  @click="batchRejection1"  >驳回</el-button>
          <el-button type="primary"   size="mini" icon="el-icon-finished" v-hasPermi="['purchase:order:wc']" @click="batchCompletion1"  >完成</el-button>
          <!-- <el-button  type="primary"  size="mini" icon="el-icon-printer" key="1" disabled>打印</el-button>
          <el-button  type="primary"  size="mini" icon="el-icon-download" key="2" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
        <el-form-item label="采购订单号" prop="purchaseOrderCode" label-width="120px">
          <el-input v-model="form.purchaseOrderCode" placeholder="请输入采购订单号" style="width: 100%" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购申请单号" prop="customerCode" label-width="120px">
              <el-select v-model="form.purchaseApplyCode"  placeholder="请选择采购申请单号" style="width: 100%" filterable  disabled @change="handleSelectionChangeApplyCode">
                <el-option
                  disabled
                  v-for="(item,index) in purchaseApplyCodeList"
                  :label="item"
                  :key="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="到货时间" prop="arriveTime" label-width="120px">
              <el-date-picker clearable
                              disabled
                              v-model="form.arriveTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              style="width: 100%"
                              placeholder="请选择到货时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请部门" prop="orderDept"  label-width="120px" >
<!--              <el-input v-model="form.orderDept" placeholder="请输入申请部门" style="width: 180px"/>-->
              <el-cascader v-model="form.orderDept"
                           disabled
                           style="width: 100%"
                           placeholder="请选择申请部门"
                           :options="deptList"
                           :show-all-levels="false"
                           :props="{value: 'id' , label: 'deptName'}"
                           filterable clearable></el-cascader>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="成品/样品" prop="purchaseType" label-width="120px">
              <el-select v-model="form.ypOrCp" placeholder="成品/样品" clearable  disabled style="width: 100%" >
                <el-option
                  v-for="dict in dict.type.tb_purchase_order_yporcp"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购类型" prop="purchaseType" label-width="120px">
              <el-select style="width: 100%"
                         v-model="form.purchaseType"
                         placeholder="请选择采购类型"
                         clearable
                         disabled
              >
                <el-option
                  v-for="dict in dict.type.tb_purchase_order_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
          <el-form-item label="申请人" prop="createBy" label-width="120px">
            <el-input v-model="form.createBy" style="width: 100%" disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="orderDesc" label-width="120px">
              <el-input v-model="form.orderDesc" type="text" placeholder="请输入内容" disabled  style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-table  border :data="form.saleList" highlight-current-row :key="tableKey"  v-loading="loadingTable" :show-summary="summaryFlag" :summary-method="getSummaries" @selection-change="handMaterial2" height="300">
<!--              <el-table-column type="selection" width="50" align="center" />-->
              <el-table-column label="物料NO" align="center" key="ematrialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="150px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="200px"/>
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" min-width="150px"/>
<!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
<!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="采购数量" align="center" key="applyNum" prop="applyNum"  :show-overflow-tooltip="true" min-width="60px" >
              </el-table-column>
              <el-table-column label="单价" align="center" key="purchasePrice" prop="purchasePrice" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="总价" align="center" key="subtotalMoney" prop="subtotalMoney" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="供应商" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" min-width="80px">
                <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="handleAddCustomer(scope.$index, scope.row)" style="font-style:normal;text-decoration:underline;" :style="isClick? '':'pointer-events:none;text-decoration:none;'" >
                    {{(scope.row.customerName=='' || scope.row.customerName==null)?"请选择供应商": scope.row.customerName}}
                  </a>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="purchaseDesc" prop="purchaseDesc"  :show-overflow-tooltip="true" min-width="60px">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.purchaseDesc" type="text" size="small"  placeholder="备注说明" required disabled />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
<!--      <pagination-->
<!--        v-show="total>0"-->
<!--        :total="total"-->
<!--        :page.sync="queryParams.pageNum"-->
<!--        :limit.sync="queryParams.pageSize"-->
<!--        @pagination="getList"-->
<!--      />-->
    </el-dialog>
  </div>
</template>

<script>
import {
  listOrder,
  getOrder,
  delOrder,
  addOrder,
  updateOrder,
  getPurchaseOrderCode,
  getOrderDetail,
  updateOrderStatus,
  updateOrderStatusReject,
  updateOrderStatusComplete
} from '@/api/system/purchase/order'
import {
  listApply,
  listApply2,
  getApply,
  getApply2,
  delApply,
  addApply,
  updateApply,
  SelectionChangeMaterial,
  getPurchaseCodeAndName,
} from '@/api/system/purchase/apply'
import { listDept, getDept, delDept, addDept, updateDept, listDeptExcludeChild } from "@/api/system/dept";
import { listCustomer, getCustomer, delCustomer, addCustomer, updateCustomer } from "@/api/system/customer";
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";
export default {
  name: "Orderreview",
  dicts: ['tb_purchase_order_status','tb_purchase_order_yporcp','tb_purchase_order_type','sys_normal_disable','busi_customer_type'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_purchase_orderreview',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      currentDataId:null,
      summaryFlag:true,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      isClick:true,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable:true,
      loadingCustomer:true,
      // 表格树数据
      deptList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      tableKey: 0,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      // 采购订单表格数据
      orderList: [],
      customerList: [],
      //部门数据
      orderDeptList:[],
      //点击选择供应商的物料行号
      mRowIndex: null,

      // 是否显示新增页面选择供应商弹出层
      openCustomer  :false,
      // 弹出层标题
      title: "",
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 新增页面添加物料弹出层标题
      titleCustomer: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],
      // 查询参数
      // 查询参数
      purchaseApplyCodeList:[],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderStatus:'dsh',
        purchaseOrderCode: null,
        ypOrCp: null,
        purchaseType: null,
        orderDept: null,
        arriveTime: null,
        billStatus: null,
        status: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      //查询价格参数
      queryParamsCustomerPrice: {
        pageNum: 1,
        pageSize: 10,
        priceType:'mr',
        customerCode:null,
        materialCode:null,
      },

      queryParamsCustomer:{
        pageNum: 1,
        pageSize: 10,
        customerCode:null,
        customerName:null,
        customerType: null,
      },
      // 表单参数
      form: {
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getDeptList();
    this.getList();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    getDeptNameById(deptId){
      for(var i=0;i<this.orderDeptList.length;i++){
        let deptId_ = this.orderDeptList[i].id;
        if((deptId+"") == (deptId_+"")){
          return this.orderDeptList[i].deptName;
        }
      }
      return "";
    },
    /** 查询部门列表 */
    getDeptList() {
      this.loading = true;
      listDept(this.queryParams).then(response => {
        this.orderDeptList = response.data
        this.deptList = this.handleTree(response.data, "id");
        this.loading = false;
      });
    },
    /** 查询采购订单列表 */
    getList() {
      this.loading = true;
      let dept = this.queryParams.applyDept;
      if(dept != null){
        this.queryParams.applyDept = dept.join(",")
      }
      listOrder(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.orderList = response.rows;
        for(var i=0;i<this.orderList.length;i++){
          let applyDept = this.orderList[i].applyDept
          if(applyDept != null){
            let deptArr = applyDept.split(",");
            let deptId = deptArr[deptArr.length-1];
            let deptName = this.getDeptNameById(deptId);
            this.orderList[i].deptName = deptName;
          }else{
            this.orderList[i].deptName = "";
          }
        }
        this.total = response.total;
        this.$forceUpdate();
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      //释放单据号
      this.releaseClash();
      this.purchaseApplyCodeList = [];
    },
    cancelMaterial() {
      this.queryParamsMaterialCode.materialName = "";
    },
    cancelCustomer() {
      this.openCustomer = false;
      this.queryParamsCustomer.customerName = "";
    },
    handMaterial2() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        purchaseOrderCode: null,
        purchaseApplyCode: null,
        ypOrCp: null,
        purchaseType: null,
        applyDept: null,
        applyDept1: null,
        customerCode:null,
        customerName:null,
        arriveTime: null,
        orerStatus: null,
        orderDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        multipleSelection2:[],
        customermultipleSelection:[],
        // 采购订单表格添加过后所选中的数据
        saleList: [],
      };
      this.resetForm("form");
    },
    //通过customerCode查询表格数据
    handleSelectionChangeApplyCode(item){
      const code = item;
      getApply2(code).then(response => {
        // this.form = response.data;
        this.form.saleList = response.data.tbPurchaseApplyDetails;
        let intArr = [];
        if (response.data.applyDept != null) {
          let arr = response.data.applyDept.split(",");
          for (var t = 0; t < arr.length; t++) {
            intArr.push(parseInt(arr[t]))
          }
        }
        this.form.applyDept = intArr;
        this.loadingTable = false;
        this.tableKey = Math.random();
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 选择供应商弹窗查询按钮操作 */
    handleQueryCustomer() {
      this.loadingCustomer = true;
      this.queryParams.pageNum = 1;
      this.getCustomerList();
    },
    /** 查询客户表列表 */
    getCustomerList(stomerCode1) {
      let stomerCode = stomerCode1;
      console.log(stomerCode);
      listCustomer(stomerCode).then(response => {
        this.customerList = response.data;
        this.total = response.total;
        this.loadingCustomer = false;
      });
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 重置新增表格按钮操作 */
    resetQueryCustomer() {
      this.queryParamsCustomer.customerCode = "";
      this.queryParamsCustomer.customerName = "";
      this.queryParamsCustomer.customerType = "";
      this.getCustomerList();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },

    /** 修改按钮操作 */
    async handleUpdate(row) {
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.id);
      //
      if(!verifyFlag){
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.deleteFlag = true;
      this.addFlag = false;
      this.showFlag = true;
      this.isClick=false,
      this.reset();
      this.open = true;
      this.loadingTable = true;
      this.title = "查看采购订单";
      const id = row.id || this.ids
      let ordercode = row.purchaseOrderCode
      this.currentDataId = id;
      getOrder(this.currentDataId).then(response => {
        this.form = response.data;
        // this.form.saleList = response.data.tbPurchaseorderDetails;
        let intArr=[];
        if(response.data.applyDept!=null){
          let arr = response.data.applyDept.split(",");
          for(var t=0;t<arr.length;t++){
            intArr.push(parseInt(arr[t]))
          }
        }
        this.form.orderDept = intArr;
        // this.loadingTable = false;
        getOrderDetail(ordercode).then(response => {
          this.form.saleList = response.data;
          console.log(row);
          // this.form.saleList[].customerName = row.tbCustomer.customerName;
          this.form.saleList.forEach((item,index)=>{
            this.form.saleList[index].customerName=row.tbCustomer.customerName;
          })
          console.log(this.form.saleList.customerName);

          this.loadingTable = false;
          this.$forceUpdate();
        });
        this.$forceUpdate();
      });
    },

    //新增页面选择供应商操作按钮
    handleAddCustomer(index, row) {
      this.mRowIndex = index;
      this.openCustomer = true;
      this.titleCustomer = "选择供应商";
      let stomerCode1 = row.materialCode;
      console.log(stomerCode1);
      this.getCustomerList(stomerCode1);
    },
    getSummaries(param){
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '';
          return;
        }else if(index === 1){
          sums[index] = '';
          return;
        }else if(index === 2){
          sums[index] = '';
          return;
        }else if(index === 3){
          sums[index] = '';
          return;
        }else if(index === 4){
          sums[index] = '总价';
          return;
        }else if(index === 6){
          sums[index] = '';
          return;
        }else if(index === 7){
          sums[index] = '';
          return;
        }
        const values = data.map(item => Number(item[column.property]));
        if (!values.every(value => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          sums[index]= Math.round(sums[index]*100)/100;
          this.form.totalMoney = sums[index]
          sums[index] += ' 元';
        }
      });
      return sums;
    },
     /** 批量通过操作按钮*/
    async batchPass(row) {
       for(let i = 0;i<this.ids.length;i++) {
         let idd = this.ids[i]
         //////////////释放上一个单据 Start//////////////////
         await this.releaseClash(this.releaseBusiBillCode);
         let verifyFlag = await this.verifyClashMth(idd);
         //
         if (!verifyFlag) {
           //禁止选择
           this.currBusiBillCode = null;
           return;
         }
         //////////////释放上一个单据 End//////////////////
       }
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      if (ids.length !== 0 ){
        this.$modal.confirm('是否确定通过？').then(function() {
          return updateOrderStatus(ids);
        }).then(() => {
          this.getList();
          this.releaseClash();
          this.$modal.msgSuccess("操作成功");
        }).catch(error => {
          // this.$modal.msgError("操作失败，"+error.message);
        });
      }else {
        this.$modal.confirm('操作失败，请先选择数据');
      }
    },

    /** 批量驳回操作按钮*/
    async batchRejection(row) {
      for(let i = 0;i<this.ids.length;i++) {
        let idd = this.ids[i]
        //////////////释放上一个单据 Start//////////////////
        await this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(idd);
        //
        if (!verifyFlag) {
          //禁止选择
          this.currBusiBillCode = null;
          return;
        }
        //////////////释放上一个单据 End//////////////////
      }
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      if (ids.length != 0 ){
        this.$modal.confirm('是否确定通过？').then(function() {
          return updateOrderStatusReject(ids);
        }).then(() => {
          this.getList();
          this.releaseClash();
          this.$modal.msgSuccess("操作成功");
        }).catch(error => {
          // this.$modal.msgError("操作失败，"+error.message);
        });
      }else {
        this.$modal.confirm('操作失败，请先选择数据');
      }
    },

    /** 批量完成操作按钮*/
    async batchCompletion(row) {
      for(let i = 0;i<this.ids.length;i++) {
        let idd = this.ids[i]
        //////////////释放上一个单据 Start//////////////////
        await this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(idd);
        //
        if (!verifyFlag) {
          //禁止选择
          this.currBusiBillCode = null;
          return;
        }
        //////////////释放上一个单据 End//////////////////
      }
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      if (ids.length != 0 ){
        this.$modal.confirm('是否确定通过？').then(function() {
          return updateOrderStatusComplete(ids);
        }).then(() => {
          this.getList();
          this.releaseClash();
          this.$modal.msgSuccess("操作成功");
        }).catch(error => {
          // this.$modal.msgError("操作失败，"+error.message);
        });
      }else {
        this.$modal.confirm('操作失败，请先选择数据');
      }
    },

    /** 通过操作按钮*/
    async batchPass1() {
      if(this.form.id != null){
        var arr = [this.form.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定修改本条订单状态？').then(function() {
        return updateOrderStatus(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.open = false;
        this.reset();
      }).catch(error => {
        // this.$modal.msgError("操作失败，"+error.message);
      });
    },

    /** 驳回操作按钮*/
    async batchRejection1() {
      if(this.form.id != null){
        var arr = [this.form.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定修改本条订单状态？').then(function() {
        return updateOrderStatusReject(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("状态修改成功");
        this.open = false;
        this.reset();
      }).catch(error => {
        // this.$modal.msgError("操作失败，"+error.message);
      });

    },

    /** 完成操作按钮*/
    async batchCompletion1() {
      if(this.form.id != null){
        var arr = [this.form.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定修改本条订单状态？').then(function() {
        return updateOrderStatusComplete(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("状态修改成功");
        this.open = false;
        this.reset();
      }).catch(error => {
        // this.$modal.msgError("操作失败，"+error.message);
      });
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
