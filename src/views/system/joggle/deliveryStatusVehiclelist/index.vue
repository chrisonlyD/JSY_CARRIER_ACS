<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="送货单NO" prop="deliveryNo" label-width="70px">
        <el-input v-model="queryParams.deliveryNo" placeholder="请输入送货单NO" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="发货地" prop="locationFrom" label-width="70px">
        <el-input v-model="queryParams.locationFrom" placeholder="请输入发货地" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="收货地" prop="locationTo" label-width="70px">
        <el-input v-model="queryParams.locationTo" placeholder="请输入收货地" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="签收类型" prop="wttyp" label-width="70px">
        <el-select
          v-model="queryParams.wttyp"
          placeholder="请选择"
          clearable
          style="width: 120px"
        >
          <el-option key="1" label="签收" value="1" />
          <el-option key="2" label="拒收" value="2" />
          <el-option key="3" label="退货" value="3" />
          <el-option key="4" label="调拨" value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="系统来源" prop="systemSource" label-width="70px">
        <el-select
          v-model="queryParams.systemSource"
          placeholder="请选择"
          clearable
          style="width: 120px"
        >
          <el-option key="SRM" label="SRM" value="SRM" />
          <el-option key="EWM" label="EWM" value="EWM" />
          <el-option key="MES" label="MES" value="MES" />
        </el-select>
      </el-form-item>
      <el-form-item label="处理状态" prop="dealStatus" label-width="70px">
        <el-select
          v-model="queryParams.dealStatus"
          placeholder="请选择"
          clearable
          style="width: 120px"
        >
          <el-option key="-1" label="已忽略" value="-1" />
          <el-option key="0" label="待过账" value="0" />
          <el-option key="1" label="已过账" value="1" />
        </el-select>
      </el-form-item>
      <br/>
      <el-form-item label="包材物料" prop="materialCode1" label-width="70px">
        <el-input v-model="queryParams.materialCode1" placeholder="请输入包材物料" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="送货单时间" label-width="75px">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" >导出</el-button>
      </el-form-item>
    </el-form>

<!--    <el-row :gutter="10" class="mb8">-->
<!--      <el-col :span="1.5">-->
<!--        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"-->
<!--          v-hasPermi="['sale:demand:add']">新增</el-button>-->
<!--      </el-col>-->
<!--      <el-col :span="1.5">-->
<!--        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled-->
<!--          v-hasPermi="['sale:demand:export']">导出</el-button>-->
<!--      </el-col>-->
<!--      <right-toolbar :showSearch.sync="showSearch" @queryTable="getListMaster"></right-toolbar>-->
<!--    </el-row>-->

    <el-table v-loading="loading" :data="vehiclelistMasterList" @selection-change="handleSelectionChange" >
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="送货单号" align="center" prop="deliveryNo" min-width="150px">
        <template v-slot="scope">
          <a href="javascript:void(0);" @click="handleDetail(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="送货包材商" align="center" prop="supplierCode" min-width="150px">
        <template v-slot="scope">
          {{ scope.row.supplierCode+'('+scope.row.supplierName+")" }}
        </template>
      </el-table-column>
      <el-table-column label="包材物料编码" align="center" prop="materialCode1" min-width="100px"/>
      <el-table-column label="包材物料名称" align="center" prop="materialName1" show-overflow-tooltip  min-width="350px"/>
      <el-table-column label="发货地" align="center" prop="locationFrom" min-width="150px" :show-overflow-tooltip="true">
        <template v-slot="scope">
          {{ scope.row.locationFrom+'('+scope.row.fromCn+")" }}
        </template>
      </el-table-column>
      <el-table-column label="收货地" align="center" prop="locationTo" min-width="150px" :show-overflow-tooltip="true">
        <template v-slot="scope">
          {{ scope.row.locationTo+'('+scope.row.toCn+")" }}
        </template>
      </el-table-column>
      <el-table-column label="签收类型" align="center" prop="wttyp" ><template v-slot="scope">
        <el-tag v-if="scope.row.wttyp==='1'" type="" >签收</el-tag>
        <el-tag v-if="scope.row.wttyp==='2'" type="danger" >拒收</el-tag>
        <el-tag v-if="scope.row.wttyp==='3'" type="warning" >退货</el-tag>
        <el-tag v-if="scope.row.wttyp==='4'" type="success" >调拨</el-tag>
        <el-tag v-if="scope.row.wttyp!=='1' && scope.row.wttyp!=='2' && scope.row.wttyp!=='3' && scope.row.wttyp!=='4'" type="info" >未知</el-tag>
      </template>
      </el-table-column>
      <el-table-column label="系统来源" align="center" prop="systemSource" />
      <el-table-column label="是否过账" align="center" prop="dealStatus" >
        <template v-slot="scope">
          <el-tag v-if="scope.row.dealStatus === -1 " type="danger" >已忽略</el-tag>
          <el-tag v-if="scope.row.dealStatus === 0 " type="danger" >待过账</el-tag>
          <el-tag v-if="scope.row.dealStatus === 1 " type="success" >已过账</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="送货单时间" align="center" prop="deliveryTime" min-width="120px">
        <template v-slot="scope">
          <span>{{ parseTime(scope.row.deliveryTime) }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template v-slot="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column> -->
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getListMaster"
    />




    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="70%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="surePostAccount" :loading="generateFlagLoading" :disabled="generateFlag">确认过账</el-button>
          <!-- <el-button type="primary" icon="el-icon-close" size="mini" @click="isIgnore" :loading="isIgnoreLoading" :disabled="isIgnoreFlag">是否忽略</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单NO" prop="deliveryNo" label-width="120px" >
              <el-input v-model="form.deliveryNo" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统来源" prop="systemSource" label-width="120px" >
              <el-input v-model="form.systemSource" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商NO" prop="supplierCode" label-width="120px">
              <el-input v-model="form.supplierCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="supplierName" label-width="120px" >
              <el-input v-model="form.supplierName" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发货地" prop="locationFrom" label-width="120px">
              <el-input v-model="form.locationFrom" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货地" prop="locationTo" label-width="120px" >
              <el-input v-model="form.locationTo" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材物料编码" prop="materialCode1" label-width="120px">
              <el-input v-model="form.materialCode1" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材物料名称" prop="materialName1" label-width="120px" >
              <el-input v-model="form.materialName1" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form.vehiclelistDetailList" v-loading="loadingDetail" height="450" :row-key="getrowkeys">
          <el-table-column label="序号" align="center" type="index" min-width="100px"/>
          <el-table-column label="包材物料编码" align="center" key="materialCode" prop="materialCode" min-width="150px" :show-overflow-tooltip="true" >
                <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="handleAddMaterial(scope.row)" style="font-style:normal;text-decoration:underline;" :style="isClick? '':'pointer-events:none;text-decoration:none;'" >
                    {{scope.row.materialCode}}
                  </a>
                </template>
          </el-table-column>
          <el-table-column label="包材物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
                           :show-overflow-tooltip="true" />
          <el-table-column label="签收数量" align="center" key="deliveryNum" prop="deliveryNum" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
          <el-table-column label="确认数量" align="center" key="approveNum" prop="approveNum" :show-overflow-tooltip="true"  min-width="100px" >
            <template v-slot="scope">
              <el-input v-model="scope.row.approveNum" maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
                placeholder="请输入" :disabled="disApproveNum" required   />
            </template>
          </el-table-column>
          <el-table-column label="类型" align="center" key="signType" prop="signType" :show-overflow-tooltip="true" min-width="100px">
            <template v-slot="scope">
              <dict-tag :options="dict.type.signtype" :value="scope.row.signType"/>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>

     <!-- 新增页面添加物料按钮弹出框 -->
     <el-dialog center :title="titleMaterial" :visible.sync="openMaterial"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelMaterial" @submit.native.prevent >
      <el-form :model="queryParamsMaterialCode"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
         <el-button type="primary" size="mini" @click="submitFormMaterial" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="物料名称" prop="materialCode" >
          <el-input
            v-model="queryParamsMaterialCode.materialCode"
            placeholder="物料NO/物料名称"
            clearable
            @keyup.enter.native="handleQueryMaterial"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable3" @selection-change="handMaterial" height="580" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" width="150"/>
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="250"/>
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"  :show-overflow-tooltip="true" />
        <!-- <el-table-column label="申请数量" align="center" key="applyNum" prop="applyNum"  :show-overflow-tooltip="true" width="120">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.applyNum" type="text" size="small"  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required maxLength = '10' />
          </template>
        </el-table-column> -->
        <el-table-column label="备注" align="center" key="billDesc" prop="purchaseDesc"  :show-overflow-tooltip="true" width="150">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.purchaseDesc" type="text" size="small"   placeholder="备注" required  />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize"
        @pagination="getpage"
      />
    </el-dialog>



  </div>
</template>

<script>
import { getVehiclelistMaster ,getVehiclelistDetail} from "@/api/system/ewmApi/status";
import {surePostAccount} from "../../../../api/system/ewmApi/status";
import { SelectionChangeMaterial,materialListWinery } from '@/api/system/purchase/apply';
export default {
  name: "DeliveryStatusVehiclelist",
  dicts: ['sys_normal_disable', 'sales_approval_status'],
  data() {
    return {
      generateFlag: false,
      // 遮罩层
      loading: true,
      loadingDetail: true,
      generateFlagLoading:false,
      isIgnoreLoading:false,
      vehiclelistMasterList: [],
      vehiclelistDetalList: [],

      disApproveNum: false,
      isClick: true,
      updateMaterialCode:"",
      loadingTable3:true,

      pagelist:[],
      billStatus: null,
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      addFlagIsShow1: true,
      loadingTable4: true,
      dateRange: [],
      disOrde: false,
      //新增页面添加物料弹出框遮罩层
      loadingTable: true,
      materialList: [],
      // 选中数组
      ids: [],
      //
      location: "",
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      //添加物料成功之后禁用
      materialButten: false,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 弹出层标题
      title: "",
      // 表格所有与物料数据
      materialList: [],
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        locationFrom: null,
        locationTo: null,
        saleDemandCode: null,
        customerCode: null,
        arriveTime: null,
        billStatus: null,
        billDesc: null,
        status: null,
        companyId: null,
        createTime: null,
        updateTime: null,
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate:{
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      // 表单参数
      form: {
        multipleSelection: [],
        vehiclelistDetailList: []
      },
      // 表单校验
      rules: {
        customerCode: [
          { required: true, message: "企业不能为空", trigger: "blur" }
        ],
        arriveTime: [
          { required: true, message: "时间不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getListMaster();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    getListMaster() {
      this.loading = true;
      getVehiclelistMaster(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.vehiclelistMasterList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(error => {
        this.loading = false;
      });
    },

    handleDetail(row) {
      this.reset();
      if(row.dealStatus == '1' || row.dealStatus == '-1'){
        //已过帐,已忽略
        this.generateFlag = true;
        this.disApproveNum = true;
        this.isClick = false;
      }else{
        //待过账
        this.generateFlag = false;
        this.disApproveNum = false;
        this.isClick = true;
      }
      this.loadingDetail = true;
      this.form.deliveryNo = row.deliveryNo;
      this.form.supplierCode = row.supplierCode;
      this.form.supplierName = row.supplierName;
      this.form.systemSource = row.systemSource;
      this.form.locationFrom = row.locationFrom;
      this.form.locationTo = row.locationTo;
      this.form.materialCode1 = row.materialCode1;
      this.form.materialName1 = row.materialName1;
      let params = {
        deliveryNo: row.deliveryNo,
        systemSource: row.systemSource
      }
      getVehiclelistDetail(params).then(response => {
        this.form.vehiclelistDetailList = response.data;
        this.form.vehiclelistDetailList.map((item) => {
          if(item.dealStatus == 0){
            item.approveNum = parseInt(item.deliveryNum);
          }else{
            item.approveNum = parseInt(item.approveNum);
          }
        })
        this.open = true;
        this.loadingDetail = false;
        this.title = "酒企送货单签收";
      }).catch(error => {
        this.loadingDetail = false;
      });
    },

    ////ljc  satrt


    
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial(val) {
      this.form.multipleSelection = val;
    },

        //新增页面添加物料操作按钮
    handleAddMaterial(row) {
      this.disabled = false
      this.updateMaterialCode = row.materialCode;
      this.queryParamsMaterialCode.location =  row.locationFrom;
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
    },

    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
      this.loadingTable3 = true;
      var ids = [];
      for(var i=0; i<this.form.vehiclelistDetailList.length ;i++){
        ids.push(this.form.vehiclelistDetailList[i].materialId)
      }
      this.queryParamsMaterialCode.ids = ids+'';
      
      // this.loadingTable = true;
      materialListWinery(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
      });
    },

        /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      if(!this.validateTableData()){
        return;
      }
      for(let i = 0;i<this.form.vehiclelistDetailList.length; i++){
        if(this.form.vehiclelistDetailList[i].materialCode != this.updateMaterialCode && this.form.vehiclelistDetailList[i].materialCode == this.form.multipleSelection[0].materialCode){
          this.$modal.msgError("选中数据已存在,请仔细检查");
          return ;
        }
        if(this.form.vehiclelistDetailList[i].materialCode == this.updateMaterialCode){
          this.form.vehiclelistDetailList[i].materialCode = this.form.multipleSelection[0].materialCode;
          this.form.vehiclelistDetailList[i].materialName = this.form.multipleSelection[0].materialName;
          // this.form.vehiclelistDetailList[i].deliveryNum = this.form.multipleSelection[0].applyNum;
          this.form.vehiclelistDetailList[i].materialId = this.form.multipleSelection[0].id;
        }
      }
      this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialCode = "";
        this.openMaterial= false;
        this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })

      //vehiclelistDetailList
      // if(this.form.saleList.length == 0){
      //   this.form.saleList = this.form.multipleSelection;
      //   this.$modal.msgSuccess("添加物料成功");
      //   this.queryParamsMaterialCode.materialCode = "";
      //   this.openMaterial= false;
      // }else{
      //   for(let i = 0; i<this.form.multipleSelection.length;i++){
      //     for(let j=0;j<this.form.saleList.length;j++){
      //       if(this.form.saleList[j].materialCode == this.form.multipleSelection[i].materialCode){
      //         this.$modal.msgError("选中数据有已经被添加的");
      //         return ;
      //       }
      //     }
      //   }
      //   for(let i = 0; i<this.form.multipleSelection.length;i++){
      //     this.form.saleList.push(this.form.multipleSelection[i]);
      //   }

      // this.$modal.msgSuccess("添加物料成功");
      //   this.queryParamsMaterialCode.materialCode = "";
      //   this.openMaterial= false;
      //   this.$nextTick(()=>{
      //   this.$refs.table.clearSelection(); //清除之前的选中状态
      // })

      // }

    },
    validateTableData(){
      if(this.form.multipleSelection.length == 0){
        this.$modal.msgError("请选择物料数据,操作失败");
        return false;
      }else if(this.form.multipleSelection.length > 1){
        this.$modal.msgError("请勿选择多条物料");
        return false;
      }else{
        // for(var i=0; i<this.form.multipleSelection.length;  i++){
        //   if(typeof(this.form.multipleSelection[i].applyNum) == 'undefined'){
        //     this.$modal.msgError("请填写需求数量,操作失败");
        //     return false;
        //   }
        // }
      }
      return true;
    },

    /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
      this.pagelist=this.materialList
      }else {
      this.materialList.forEach(item=>{
        let num = 0
          this.pagelist.some(val =>{
          num++
            if(val.id===item.id){
                val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
      }
      this.loadingTable3 = true;
      var ids = [];
      for(var i=0; i<this.form.vehiclelistDetailList.length ;i++){
        ids.push(this.form.vehiclelistDetailList[i].materialId)
      }
      this.queryParamsMaterialCode.ids = ids+'';
      // this.loadingTable = true;
      materialListWinery(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
         for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
       });
  },

    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialCode = "";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialCode = "";
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    ///////ljc end



    surePostAccount(){
      this.$confirm('确定要进行过账操作吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        for(let i = 0;i<this.form.vehiclelistDetailList.length;i++){
          if(this.form.vehiclelistDetailList[i].approveNum  == 'undefined' ){
            this.$modal.msgError("确认数量不能为空");
            return;
          }
          // let  deliveryNum = parseInt(this.form.vehiclelistDetailList[i].deliveryNum) 
          // let  approveNum = parseInt(this.form.vehiclelistDetailList[i].approveNum)
          // if(deliveryNum < approveNum){
          //   this.$modal.msgError("确认数量大于签收数量");
          //   return;
          // }
         
        }
        this.generateFlagLoading = true;
        surePostAccount(this.form).then(response => {
          this.getListMaster();
          this.generateFlagLoading = false;
          this.$modal.msgSuccess("过账成功");
          this.open = false;
        }).catch(error => {
          this.generateFlagLoading = false;
        });
      });
    },

    isIgnore(){
      this.$confirm('确定要进行忽略操作吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() =>{
        this.isIgnoreLoading = true;

      });
      
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.materialButten = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleDemandCode: null,
        customerCode: null,
        arriveTime: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection: [],
        multipleSelection2: [],
        multipleSelection3:[],
        saleList: [],
        packingMaterialAssemblyCode:null,
        //物料模板添加选中的数据
        templateList: [],
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getListMaster();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    resetQueryGroupTemplate(){
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.addFlag = false;
      this.showFlag = true;
      this.addFlagIsShow1 = true;
      this.reset();
      this.open = true;
      this.title = "修改销售需求单";
      const id = row.id || this.ids
      this.currentDataId = id;
      this.billStatus = row.billStatus;
      getDemand(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
        this.loadingDetail = true;
        this.form.saleList = response.data.tbSaleDemandDetails;
        this.loadingDetail = false;
      });
      this.getCustomerList();
    },

    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        this.customerList = [];
        for (let i = 0; i < response.data.length; i++) {
          if(response.data[i].customerType!="gys"){
            this.customerList.push("(" + response.data[i].customerCode + ")" + response.data[i].customerName);
          }

        }
      });
    },


    // /** 验证添加物料按钮表格数据完整性 */
    // validateTableData() {
    //   for (var i = 0; i < this.form.multipleSelection.length; i++) {
    //     if (this.form.multipleSelection[i].demandNum == null || this.form.multipleSelection[i].demandNum == '') {
    //       this.$modal.msgError("请填写数量");
    //       return false;

    //     }
    //   }
    //   return true;
    // },



    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if(!this.validateTableData111()){
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if (this.billStatus == 2) {
              this.$modal.msgError("操作失败,该需求单已创建订单");
              return;
            }
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            }
            updateDemand(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getListMaster();
            }).catch(msgError =>{
              this.disOrde = false;
            });

          } else {
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            };
            addDemand(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getListMaster();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }

        }
      });
    },

    validateTableData111() {
      if(!this.form.customerCode) {
        this.$modal.msgError("请选择企业");
        return false;
      }else if(!this.form.arriveTime) {
        this.$modal.msgError("请选择到货时间");
        return false;
      }
      return true;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.saleList.length == 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      } else {
        for (var i = 0; i < this.form.saleList.length; i++) {
          if (this.form.saleList[i].demandNum == null || this.form.saleList[i].demandNum == '') {
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      let index = null;
      for (var i = 0; i < this.form.customerCode.length; i++) {
        if (this.form.customerCode[i] == ')') {
          index = i;
        }
      }
      this.form.customerCode = this.form.customerCode.slice(1, index);

      return true;
    },

    validateTableDataTow(){
      if(this.form.multipleSelection3 == 0){
        this.$modal.msgError("请选择物料模板数据,操作失败");
        return false;
      }
      else{
        for(var i=0; i<this.form.multipleSelection3.length;  i++){
          if(typeof(this.form.multipleSelection3[i].ploidy) == 'undefined'){
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDatafo(){
      if(this.form.multipleSelection3.length > 1){
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
    },

    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.saleList.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.form.saleList = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if (this.billStatus == 0) {
        const ids = [this.currentDataId];
        this.$modal.confirm('是否确认删除').then(function () {
          return delDemand(ids);
        }).then(() => {
          this.getListMaster();
          this.$modal.msgSuccess("删除成功");
          this.cancel();
        }).catch(() => { });
      } else {
        this.$modal.msgError("操作失败,该需求单已创建订单");
      }

    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('system/deliveryStatusVehiclelist/exportDeliveryVehicle', {
        ...this.queryParams
      }, `酒企签收过账_${new Date().getTime()}.xlsx`)

    },


  }

};
</script>
