<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="拣货单NO" prop="pickupCode" label-width="80px">
        <el-input v-model="queryParams.pickupCode" placeholder="请输入拣货单NO" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>



    <el-table v-loading="loading" :data="pickupList" @selection-change="handleSelectionChange">

      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="拣货单号" align="center" prop="pickupCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.pickupCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode" />
      <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" />
      <el-table-column label="拣货时间" align="center" prop="pickupTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.pickupTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="拣货状态" align="center" prop="billStatus">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_pickup_status" :value="scope.row.billStatus" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
      <el-table-column label="制单人" align="center" prop="createBy" width="180" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-check" size="mini" @click="submitForm"  :disabled="multiple1" :loading="pickupBtnLoading" >完成拣货</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form"  label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="拣货单NO" prop="pickupCode" label-width="120px">
              <el-input v-model="form.pickupCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单类型" prop="orderType" label-width="120px">
              <el-select style="width:100%" v-model="form.orderType" placeholder="请选择销售订单类型" clearable disabled>
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拣货时间" prop="pickupTime" label-width="120px">
              <el-date-picker clearable disabled v-model="form.pickupTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择到货时间" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材成品NO" prop="packingMaterialFinishedCode" label-width="120px">
              <!-- <el-input v-model="form.packingMaterialFinishedCode"   disabled style="width:100%" placeholder=""/> -->
              <el-input v-model="form.packingMaterialFinishedCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <!-- <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:100%" placeholder=""/> -->
              <el-input v-model="form.packingMaterialAssemblyCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form.tbPickupDetail" v-loading="loadingDetail" height="300" >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="总数量" align="center" key="jianhuo" prop="jianhuo" :show-overflow-tooltip="true" min-width="80px">
          </el-table-column>
          <el-table-column label="本次拣货" align="center" key="pickupNum" prop="pickupNum" :show-overflow-tooltip="true" min-width="80px">
          </el-table-column>

          <el-table-column label="推荐库位" align="center" key="recommendStorageLocation" prop="recommendStorageLocation"  min-width="100px"
            :show-overflow-tooltip="true">
          </el-table-column>
          <el-table-column label="拣货库位" align="center" key="deliveryStorageLocation" prop="deliveryStorageLocation"  min-width="100px" fixed="right"
            :show-overflow-tooltip="true">
            <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="handleAddCustomer(scope.$index, scope.row)" style="font-style:italic;text-decoration:underline;"  >
                    {{(scope.row.deliveryStorageLocation=='' || scope.row.deliveryStorageLocation==null)?"请选择库位": scope.row.deliveryStorageLocation}}
                  </a>
                </template>
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 库位弹出库 -->
    <el-dialog center :title="titlePickup" :visible.sync="openPickup" width="60%" append-to-body align="center" :close-on-click-modal="false" @close="cancel1" @submit.native.prevent>
      <el-form :model="queryParams1" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="100px">
            <el-form-item>
              <el-button type="primary" size="mini" icon="el-icon-circle-check" @click="submitFormWarehouse" :disabled="multiple2">确 定 &nbsp;&nbsp;&nbsp;</el-button>
            </el-form-item>
            <el-form-item label="拣货总数量:" prop="pickupNum" >
          <el-input v-model="form.pickupNum" disabled  />
        </el-form-item>
      </el-form>

    <el-table  :data="warehouseList"   @selection-change="handleSelectionChange1"  :row-key="getrowkeys" ref="table" >
      <el-table-column type="selection" width="55" align="center"  :reserve-selection="true" />
      <el-table-column label="序号" align="center" type="index" />
      <!-- <el-table-column label="上级仓库NO" align="center" prop="topCode" /> -->
      <el-table-column label="上级仓库名称" align="center" prop="topName" />
      <!-- <el-table-column label="仓库NO" align="center" prop="parentWarehouseCode" > -->
      <!-- </el-table-column> -->
      <el-table-column label="仓库名称" align="center" prop="parentName" >
        </el-table-column>
        <el-table-column label="库位编号" align="center" prop="warehouseName" >
      </el-table-column>
      <el-table-column label="库存数量" align="center" prop="stockNum" >
      </el-table-column>
      <!-- <el-table-column label="拣货数量" align="center" prop="pickingNumber" >
      </el-table-column> -->
      <el-table-column label="拣货数量" align="center" key="pickingNumber" prop="pickingNumber" :show-overflow-tooltip="true" width="100">
          <template slot-scope="scope">
            <el-input v-model="scope.row.pickingNumber" type="text" size="small" placeholder="请填写拣货数量" maxLength = '10' required />
          </template>
        </el-table-column>

        <!-- <el-table-column label="是否可用" align="center" prop="status">
          <template slot-scope="scope">
            <dict-tag :options="dict.type.sys_inspect" :value="scope.row.status"/>
          </template>
        </el-table-column> -->
    </el-table>
    <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParams1.pageNum"
      :limit.sync="queryParams1.pageSize"
      @pagination="listWarehouse11"
    />
  </el-dialog>
  </div>
</template>
<!-- <style lang="scss" scoped>
::v-deep .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style> -->
<script>
import { listpickup, getpickup,liststock,pickupStatus,selectListGFStock } from "@/api/system/sale/pickup";
import {getStatistics } from "@/api/system/webSocket";
import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";

export default {
  name: "ConfirmPicking",
  dicts: ['sys_normal_disable', 'sales_approval_status', 'sale_order_type', 'tb_pickup_status','sys_inspect'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_confirmPicking',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      temporaryRecord:[],
      pickupNum:null,
      multiple2:true,
      warehouseList:[],
      // customermultipleSelection:[],
      dateRange: [],
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩
      loadingDetail: true,
      pickupBtnLoading: false,
      materialList: [],
      //点击选择供应商的物料行号
      mRowIndex: null,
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
      total1:0,
      // 物料需求单对象表格数据
      pickupList: [],
      // 弹出层标题
      title: "",
      titlePickup:"",
      openPickup:false,
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        billStatus: 0,
        status:0
      },
      queryParams1: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        status: 0,
        materialCode:null,
      },
      // 表单参数
      form: {
        multipleSelection: [],
        saleOrderCode: null,
      },

    };
  },
  created() {
    this.getList();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    /** 查询物料需求单对象列表 */
    getList() {
      this.loading = true;
      listpickup(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.pickupList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.multiple1 = true;
      //释放单据号
      this.releaseClash();
    },
    cancel1() {
      this.openPickup=false;
      this.multiple2=true;
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleOrderCode: null,
        customerCode: null,
        pickupTime: null,
        pickupCode: null,
        pickupNum: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        multipleSelection2: [],
        tbPickupDetail: [],
        multipleSelection:[],
        deliveryStorageLocation:null,
        recommendStorageLocation:null,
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
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1

    },
    // 多选框选中数据
    handleSelectionChange1(selection) {
      this.single = selection.length !== 1
      this.form.multipleSelection =selection;
      if(selection.length===0){
        this.multiple2=true;
      }else{
        this.multiple2=false;
      }
    },

    //分页记住ID
    getrowkeys(row) {
      return row.id
    },

    /** 点击拣货单号 */
    async handleUpdate(row) {
      //////////////释放上一个单据 Start//////////////////
      this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.pickupCode);
      //
      if(!verifyFlag){
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      if(parseInt(row.billStatus)  === 0){
        this.multiple1=false;
      }
      this.reset();
      this.open = true;
      this.title = "拣货单详情";
      const id = row.id || this.ids
      this.billStatus = row.billStatus;
      getpickup(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
      if(row.tbPackingFinished==null){
          this.form.packingMaterialFinishedCode = row.packingMaterialFinishedCode;
          this.form.packingMaterialFinishedCodeAndName = row.packingMaterialFinishedCode;
      }else{
        this.form.packingMaterialFinishedCode = row.tbPackingFinished.packingMaterialFinishedCode;
        this.form.packingMaterialFinishedCodeAndName = "(" + row.tbPackingFinished.packingMaterialFinishedCode + ")" + row.tbPackingFinished.tbPackingMaterialFinishedName;
      }
      if(row.tbPackingAssembly==null){
        this.form.packingMaterialAssemblyCode = row.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = row.packingMaterialAssemblyCode;
      }else{
        this.form.packingMaterialAssemblyCode = row.tbPackingAssembly.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = "(" + row.tbPackingAssembly.packingMaterialAssemblyCode + ")" + row.tbPackingAssembly.packingMaterialAssemblyName;
      }
        this.loadingDetail = true;
        let b =[];
        for(let a=0;a<response.data.tbPickupDetail.length;a++){
         if(response.data.tbPickupDetail[a].pickupNum!=0&&response.data.tbPickupDetail[a].pickupNum!=''&&response.data.tbPickupDetail[a].pickupNum!=null){
            b.push(response.data.tbPickupDetail[a])
         }
        }
        this.form.tbPickupDetail = b;
        for(let b = 0 ; b<this.form.tbPickupDetail.length;b++){
          this.form.tbPickupDetail[b].jianhuo = this.form.tbPickupDetail[b].pickupNum
        }
         b=[];
        this.loadingDetail = false;
      });
    },

    //新增页面选择供应商操作按钮
    handleAddCustomer(index, row) {
      this.warehouseList =[];
      this.form.pickupNum = row.jianhuo;
      this.mRowIndex = index;
      this.openPickup = true;
      this.titlePickup = "选择库位";
      let code = row.materialCode;
      this.temporaryRecord = [];
      for (let i = 0; i < this.form.tbPickupDetail.length; i++) {
       if (this.form.tbPickupDetail[i].materialCode == code){
         let oldRow = this.form.tbPickupDetail[i];
         let s = Object.assign({},oldRow);
         this.temporaryRecord.push(s);
       }
      };
      this.queryParams1.materialCode = row.materialCode;
      this.listWarehouse11();

    },
        /** 查询仓库列表 */
      listWarehouse11() {
        selectListGFStock(this.queryParams1).then(response => {
        this.warehouseList =response.rows;
         this.total1 = response.total;
      });
    },
    submitFormWarehouse(){
      let a='';
      let b = 0;
      for(let j=0;j<this.form.multipleSelection.length;j++){

          b+= parseInt(this.form.multipleSelection[j].pickingNumber);

      }
      //let c = this.form.pickupNum

      if(parseInt(b) === parseInt(this.form.pickupNum)){
        let rowIndex = this.mRowIndex;
      let oldRow = this.form.tbPickupDetail[rowIndex];
      let s0 = Object.assign({},oldRow);
       for (let i = 0; i < this.temporaryRecord.length ; i++) {
        this.form.tbPickupDetail.splice(this.form.tbPickupDetail.findIndex(item => item.materialCode === this.temporaryRecord[0].materialCode), 1)
      }
      // this.form.saleList.splice(rowIndex, 1)
      for (let i = 0; i < this.form.multipleSelection.length; i++) {
        let s = Object.assign({},s0);
        //pickupNum deliveryStorageLocation
        // s.purchaseNum = this.customermultipleSelection[i].purchaseNum;
        // s.purchasePrice = this.customermultipleSelection[i].pricePricing;
        // s.subtotalMoney = parsepInt(this.customermultipleSelection[i].purchaseNum) * (this.customermultipleSelection[i].pricePricing - 0);
        // s.materialCode = this.customermultipleSelection[i].materialCode;
        // s.materialName = this.customermultipleSelection[i].materialName;
        s.pickupNum = this.form.multipleSelection[i].pickingNumber;
        s.deliveryStorageLocation = this.form.multipleSelection[i].warehouseName
        this.form.tbPickupDetail.push(s);
        this.tableKey = Math.random();

      }

      // this.form.saleList.splice(this.mRowIndex,1);
      // this.resetQueryCustomer();
      this.tableKey = Math.random();
      // this.queryParamsMaterialCode.materialName = "";
      // this.openCustomer= false;
      this.openPickup=false;
    }else{
        this.$modal.msgError("操作失败,本次拣货数量不足");
        return false;
      }
      this.openPickup=false;
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    //点击完成拣货
    submitForm(){
      for(let i=0;i<this.form.tbPickupDetail.length;i++){
          if(this.form.tbPickupDetail[i].deliveryStorageLocation==null){
            this.$modal.msgError("操作失败,请选择拣货库位");
            return;
          }
      }
      this.$modal.confirm('是否确认拣货', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.pickupBtnLoading = true;
          pickupStatus(this.form).then(response => {
            this.$modal.msgSuccess("拣货成功");
            this.open=false;
            this.pickupBtnLoading = false;
            this.getList();
            getStatistics().then(response => {
                });
          }).catch(e=>{
            this.pickupBtnLoading = false;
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
